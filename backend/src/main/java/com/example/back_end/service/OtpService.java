package com.example.back_end.service;

import com.example.back_end.entity.OtpChallenge;
import com.example.back_end.repository.OtpChallengeRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Locale;

@Service
@Slf4j
public class OtpService {
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final int OTP_EXPIRY_MINUTES = 10;
    private static final int MAX_FAILED_ATTEMPTS = 5;

    private final OtpChallengeRepository otpChallengeRepository;
    private final PasswordEncoder passwordEncoder;

    public OtpService(OtpChallengeRepository otpChallengeRepository, PasswordEncoder passwordEncoder) {
        this.otpChallengeRepository = otpChallengeRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public String generateOtp(String email) {
        String normalizedEmail = normalizeEmail(email);
        String otp = String.format("%06d", RANDOM.nextInt(1_000_000));
        otpChallengeRepository.save(new OtpChallenge(
                normalizedEmail,
                passwordEncoder.encode(otp),
                LocalDateTime.now().plusMinutes(OTP_EXPIRY_MINUTES),
                0));
        log.info("Generated OTP for {}", normalizedEmail);
        return otp;
    }

    @Transactional
    public boolean validateOtp(String email, String otp) {
        String normalizedEmail = normalizeEmail(email);
        OtpChallenge challenge = otpChallengeRepository.findByEmailForUpdate(normalizedEmail).orElse(null);
        if (challenge == null) {
            return false;
        }
        if (challenge.getExpiresAt().isBefore(LocalDateTime.now())
                || challenge.getFailedAttempts() >= MAX_FAILED_ATTEMPTS) {
            otpChallengeRepository.delete(challenge);
            return false;
        }
        if (passwordEncoder.matches(otp, challenge.getOtpHash())) {
            otpChallengeRepository.delete(challenge);
            return true;
        }

        challenge.setFailedAttempts(challenge.getFailedAttempts() + 1);
        if (challenge.getFailedAttempts() >= MAX_FAILED_ATTEMPTS) {
            otpChallengeRepository.delete(challenge);
        } else {
            otpChallengeRepository.save(challenge);
        }
        return false;
    }

    @Transactional
    public void removeOtp(String email) {
        otpChallengeRepository.deleteById(normalizeEmail(email));
    }

    private String normalizeEmail(String email) {
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Email is required to manage an OTP.");
        }
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
