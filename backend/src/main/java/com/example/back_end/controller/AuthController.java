package com.example.back_end.controller;

import com.example.back_end.dto.AuthResponseDTO;
import com.example.back_end.dto.LoginRequestDTO;
import com.example.back_end.dto.OtpResponseDTO;
import com.example.back_end.dto.OtpVerifyDTO;
import com.example.back_end.dto.UserCreateDTO;
import com.example.back_end.entity.User;
import com.example.back_end.repository.UserRepository;
import com.example.back_end.security.AuthenticatedPrincipal;
import com.example.back_end.service.OtpService;
import com.example.back_end.service.SmsService;
import com.example.back_end.service.TokenRevocationService;
import com.example.back_end.service.UserService;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@Slf4j
public class AuthController {

    @Autowired
    private UserService userService;

    @Autowired
    private OtpService otpService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SmsService smsService;

    @Autowired
    private TokenRevocationService tokenRevocationService;

    /**
     * Register a new user and send a verification OTP by SMS.
     * POST /api/auth/register
     */
    @PostMapping("/register")
    public ResponseEntity<OtpResponseDTO> register(@Valid @RequestBody UserCreateDTO userCreateDTO) {
        log.info("Register request for email: {}", userCreateDTO.getEmail());
        userService.createUser(userCreateDTO);
        String otp = otpService.generateOtp(userCreateDTO.getEmail());
        if (!smsService.sendOtpSms(userCreateDTO.getPhone(), otp)) {
            otpService.removeOtp(userCreateDTO.getEmail());
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(new OtpResponseDTO(
                            userCreateDTO.getEmail(),
                            "We couldn't send the verification SMS. Check your mobile number and try again."));
        }

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new OtpResponseDTO(
                        userCreateDTO.getEmail(),
                        "A verification code has been sent by SMS to your mobile number."));
    }

    /**
     * Verify Register OTP (Step 2: Activate account & return Auth Token)
     * POST /api/auth/register/verify
     */
    @PostMapping("/register/verify")
    public ResponseEntity<AuthResponseDTO> verifyRegisterOtp(@Valid @RequestBody OtpVerifyDTO otpVerifyDTO) {
        log.info("Verify registration OTP request for email: {}", otpVerifyDTO.getEmail());
        boolean valid = otpService.validateOtp(otpVerifyDTO.getEmail(), otpVerifyDTO.getOtp());
        if (!valid) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
        }
        AuthResponseDTO authResponse = userService.authenticateAfterOtp(otpVerifyDTO.getEmail());
        return ResponseEntity.ok(authResponse);
    }

    /**
     * Resend OTP by SMS to the registered phone number.
     * POST /api/auth/resend-otp
     */
    @PostMapping("/resend-otp")
    public ResponseEntity<Map<String, String>> resendOtp(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        if (!StringUtils.hasText(email)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email is required to identify your account."));
        }

        User user = userRepository.findByEmailIgnoreCase(email.trim()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "No account was found for this email address."));
        }
        if (!StringUtils.hasText(user.getPhone())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "No mobile number is saved for this account."));
        }

        String otp = otpService.generateOtp(user.getEmail());
        if (!smsService.sendOtpSms(user.getPhone(), otp)) {
            otpService.removeOtp(user.getEmail());
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(Map.of("message", "We couldn't send the verification SMS. Please try again."));
        }

        return ResponseEntity.ok(Map.of("message", "A new verification code was sent by SMS to your mobile number."));
    }

    /**
     * Direct Login (Email + Password -> Instant Auth Token)
     * POST /api/auth/login
     */
    @PostMapping("/login")
    public ResponseEntity<AuthResponseDTO> login(@Valid @RequestBody LoginRequestDTO loginRequestDTO) {
        log.info("Direct login request for email: {}", loginRequestDTO.getEmail());
        AuthResponseDTO authResponse = userService.authenticate(loginRequestDTO);
        return ResponseEntity.ok(authResponse);
    }

    /**
     * Request 6-digit OTP for Forgot Password
     * POST /api/auth/forgot-password/request-otp
     */
    @PostMapping("/forgot-password/request-otp")
    public ResponseEntity<?> requestForgotPasswordOtp(@Valid @RequestBody com.example.back_end.dto.ForgotPasswordRequestDTO request) {
        log.info("Forgot password OTP request for email: {}", request.getEmail());
        User user = userRepository.findByEmailIgnoreCase(request.getEmail().trim()).orElse(null);
        if (user == null) {
            log.warn("Forgot password requested for non-existent email: {}", request.getEmail());
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of(
                    "message", "No registered account was found with this email address."
            ));
        }
        if (!StringUtils.hasText(user.getPhone())) {
            return ResponseEntity.badRequest().body(Map.of(
                    "message", "No mobile number is saved for this account. Contact support to reset your password."
            ));
        }

        String otp = otpService.generateOtp(user.getEmail());
        if (!smsService.sendOtpSms(user.getPhone(), otp)) {
            otpService.removeOtp(user.getEmail());
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                    "message", "We couldn't send the password reset SMS. Please try again."
            ));
        }

        return ResponseEntity.ok(Map.of(
                "email", user.getEmail(),
                "message", "A 6-digit password reset PIN was sent by SMS to your mobile number."
        ));
    }

    /**
     * Reset Password via 6-digit PIN and immediately authenticate
     * POST /api/auth/forgot-password/reset
     */
    @PostMapping("/forgot-password/reset")
    public ResponseEntity<?> resetPassword(@Valid @RequestBody com.example.back_end.dto.ForgotPasswordResetDTO request) {
        log.info("Forgot password reset attempt for email: {}", request.getEmail());
        try {
            AuthResponseDTO authResponse = userService.resetPasswordWithOtp(request);
            return ResponseEntity.ok(authResponse);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    /**
     * Logout user
     * POST /api/auth/logout
     */
    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout(
            @AuthenticationPrincipal AuthenticatedPrincipal principal) {
        tokenRevocationService.revoke(principal.tokenId(), principal.expiresAtEpochSeconds());
        return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
    }
}
