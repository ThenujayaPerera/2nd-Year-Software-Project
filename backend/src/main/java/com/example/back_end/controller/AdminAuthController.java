package com.example.back_end.controller;

import com.example.back_end.dto.AdminDTO;
import com.example.back_end.dto.AdminLoginResponseDTO;
import com.example.back_end.entity.Admin;
import com.example.back_end.entity.User;
import com.example.back_end.repository.AdminRepository;
import com.example.back_end.repository.UserRepository;
import com.example.back_end.security.JwtTokenService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.Map;

@RestController
@RequestMapping("/api/admin-auth")
@RequiredArgsConstructor
@Slf4j
public class AdminAuthController {

    private final AdminRepository adminRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenService tokenService;

    @PostMapping("/login")
    public ResponseEntity<?> loginAdmin(@RequestBody Map<String, String> loginData) {
        String email = loginData.get("email");
        String password = loginData.get("password");

        if (email == null || password == null || email.trim().isEmpty() || password.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email and password are required"));
        }

        email = email.trim();

        log.info("Admin login attempt for: {}", email);

        Admin admin = adminRepository.findByEmailIgnoreCase(email).orElse(null);
        String adminRole = admin != null ? normalizeAdminRole(admin.getRole()) : null;
        if (admin != null
                && adminRole != null
                && Boolean.TRUE.equals(admin.getIsActive())
                && admin.getPassword() != null
                && passwordEncoder.matches(password, admin.getPassword())) {
            log.info("Admin login successful via admins table for: {}", email);
            String token = tokenService.createToken(admin.getId(), admin.getEmail(), adminRole, true);
            return ResponseEntity.ok(AdminLoginResponseDTO.from(admin, token));
        }

        User user = userRepository.findByEmailIgnoreCase(email).orElse(null);
        if (user != null
                && isAdminRole(user.getRole())
                && Boolean.TRUE.equals(user.getIsActive())
                && user.getPassword() != null
                && passwordEncoder.matches(password, user.getPassword())) {
            String role = normalizeAdminRole(user.getRole());
            log.info("Admin login successful via users table for: {}", email);
            String token = tokenService.createToken(user.getId(), user.getEmail(), role, true);
            Admin mappedAdmin = new Admin();
            mappedAdmin.setId(user.getId());
            mappedAdmin.setName(user.getName());
            mappedAdmin.setEmail(user.getEmail());
            mappedAdmin.setRole(role);
            mappedAdmin.setIsActive(user.getIsActive());
            return ResponseEntity.ok(AdminLoginResponseDTO.from(mappedAdmin, token));
        }

        log.warn("Admin login failed for: {}", email);
        return ResponseEntity.status(401).body(Map.of("message", "Invalid email or password"));
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerAdmin(@Valid @RequestBody Admin admin) {
        if (adminRepository.findByEmailIgnoreCase(admin.getEmail()).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email already exists"));
        }
        if (admin.getPassword().length() < 12) {
            return ResponseEntity.badRequest().body(Map.of("message", "Admin passwords must be at least 12 characters."));
        }
        if (admin.getRole() == null || admin.getRole().isBlank()) {
            admin.setRole("ADMIN");
        }
        if (!"ADMIN".equalsIgnoreCase(admin.getRole()) && !"SUPER_ADMIN".equalsIgnoreCase(admin.getRole())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Role must be ADMIN or SUPER_ADMIN"));
        }
        admin.setRole(admin.getRole().toUpperCase());
        admin.setPassword(passwordEncoder.encode(admin.getPassword()));
        Admin savedAdmin = adminRepository.save(admin);
        return ResponseEntity.status(HttpStatus.CREATED).body(AdminDTO.from(savedAdmin));
    }

    private boolean isAdminRole(String role) {
        return "admin".equalsIgnoreCase(role) || "super_admin".equalsIgnoreCase(role);
    }

    private String normalizeAdminRole(String role) {
        if ("super_admin".equalsIgnoreCase(role)) {
            return "SUPER_ADMIN";
        }
        return "admin".equalsIgnoreCase(role) ? "ADMIN" : null;
    }
}
