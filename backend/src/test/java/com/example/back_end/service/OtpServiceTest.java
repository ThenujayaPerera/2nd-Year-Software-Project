package com.example.back_end.service;

import com.example.back_end.entity.OtpChallenge;
import com.example.back_end.repository.OtpChallengeRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class OtpServiceTest {
    @Mock
    private OtpChallengeRepository otpChallengeRepository;

    private PasswordEncoder passwordEncoder;
    private OtpService otpService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        passwordEncoder = new BCryptPasswordEncoder();
        otpService = new OtpService(otpChallengeRepository, passwordEncoder);
    }

    @Test
    void generatedOtpIsHashedAndCanBeUsedOnce() {
        when(otpChallengeRepository.save(any(OtpChallenge.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        String otp = otpService.generateOtp(" Customer@Example.com ");

        ArgumentCaptor<OtpChallenge> challengeCaptor = ArgumentCaptor.forClass(OtpChallenge.class);
        verify(otpChallengeRepository).save(challengeCaptor.capture());
        OtpChallenge challenge = challengeCaptor.getValue();
        assertTrue(challenge.getEmail().equals("customer@example.com"));
        assertTrue(passwordEncoder.matches(otp, challenge.getOtpHash()));
        when(otpChallengeRepository.findByEmailForUpdate("customer@example.com"))
                .thenReturn(Optional.of(challenge));

        assertTrue(otpService.validateOtp("CUSTOMER@example.com", otp));
        verify(otpChallengeRepository).delete(challenge);
    }

    @Test
    void invalidOtpIsDeletedAfterFiveAttempts() {
        OtpChallenge challenge = new OtpChallenge(
                "customer@example.com",
                passwordEncoder.encode("123456"),
                LocalDateTime.now().plusMinutes(10),
                0);
        when(otpChallengeRepository.findByEmailForUpdate("customer@example.com"))
                .thenReturn(Optional.of(challenge));

        for (int attempt = 0; attempt < 5; attempt++) {
            assertFalse(otpService.validateOtp("customer@example.com", "000000"));
        }

        assertEquals(5, challenge.getFailedAttempts());
        verify(otpChallengeRepository, times(1)).delete(challenge);
    }
}
