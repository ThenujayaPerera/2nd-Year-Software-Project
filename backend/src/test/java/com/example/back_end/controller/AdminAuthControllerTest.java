package com.example.back_end.controller;

import com.example.back_end.repository.AdminRepository;
import com.example.back_end.repository.UserRepository;
import com.example.back_end.security.JwtTokenService;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class AdminAuthControllerTest {
    @Test
    void rejectsLegacyDefaultPasswordWithoutMatchingAccount() {
        AdminRepository adminRepository = mock(AdminRepository.class);
        UserRepository userRepository = mock(UserRepository.class);
        PasswordEncoder passwordEncoder = mock(PasswordEncoder.class);
        JwtTokenService tokenService = mock(JwtTokenService.class);
        when(adminRepository.findByEmailIgnoreCase("admin@example.com")).thenReturn(Optional.empty());
        when(userRepository.findByEmailIgnoreCase("admin@example.com")).thenReturn(Optional.empty());

        AdminAuthController controller = new AdminAuthController(
                adminRepository,
                userRepository,
                passwordEncoder,
                tokenService);

        assertEquals(HttpStatus.UNAUTHORIZED,
                controller.loginAdmin(Map.of("email", "admin@example.com", "password", "admin123")).getStatusCode());
    }
}
