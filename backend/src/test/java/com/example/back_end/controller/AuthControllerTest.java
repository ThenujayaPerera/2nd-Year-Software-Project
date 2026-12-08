package com.example.back_end.controller;

import com.example.back_end.dto.ForgotPasswordRequestDTO;
import com.example.back_end.dto.OtpResponseDTO;
import com.example.back_end.dto.UserCreateDTO;
import com.example.back_end.entity.User;
import com.example.back_end.repository.UserRepository;
import com.example.back_end.service.OtpService;
import com.example.back_end.service.SmsService;
import com.example.back_end.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class AuthControllerTest {

    @Test
    void registrationReportsSmsFailureInsteadOfClaimingOtpWasSent() {
        UserService userService = mock(UserService.class);
        OtpService otpService = mock(OtpService.class);
        SmsService smsService = mock(SmsService.class);
        AuthController controller = createController(userService, otpService, mock(UserRepository.class), smsService);
        UserCreateDTO request = new UserCreateDTO();
        request.setEmail("customer@example.com");
        request.setPhone("0771234567");
        when(otpService.generateOtp(request.getEmail())).thenReturn("123456");
        when(smsService.sendOtpSms(request.getPhone(), "123456")).thenReturn(false);

        ResponseEntity<OtpResponseDTO> response = controller.register(request);

        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, response.getStatusCode());
        assertTrue(response.getBody().getMessage().contains("SMS"));
        verify(otpService).removeOtp(request.getEmail());
    }

    @Test
    void passwordResetOtpUsesThePhoneSavedOnTheAccount() {
        OtpService otpService = mock(OtpService.class);
        SmsService smsService = mock(SmsService.class);
        UserRepository userRepository = mock(UserRepository.class);
        AuthController controller = createController(mock(UserService.class), otpService, userRepository, smsService);
        User user = new User();
        user.setEmail("customer@example.com");
        user.setPhone("0771234567");
        when(userRepository.findByEmailIgnoreCase(user.getEmail())).thenReturn(Optional.of(user));
        when(otpService.generateOtp(user.getEmail())).thenReturn("123456");
        when(smsService.sendOtpSms(user.getPhone(), "123456")).thenReturn(true);

        ResponseEntity<?> response = controller.requestForgotPasswordOtp(
                new ForgotPasswordRequestDTO(user.getEmail()));

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue(((Map<?, ?>) response.getBody()).get("message").toString().contains("SMS"));
        verify(smsService).sendOtpSms(user.getPhone(), "123456");
    }

    private AuthController createController(
            UserService userService,
            OtpService otpService,
            UserRepository userRepository,
            SmsService smsService) {
        AuthController controller = new AuthController();
        ReflectionTestUtils.setField(controller, "userService", userService);
        ReflectionTestUtils.setField(controller, "otpService", otpService);
        ReflectionTestUtils.setField(controller, "userRepository", userRepository);
        ReflectionTestUtils.setField(controller, "smsService", smsService);
        return controller;
    }
}
