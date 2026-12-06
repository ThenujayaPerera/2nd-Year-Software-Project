package com.example.back_end.dto;

import com.example.back_end.entity.Admin;

public record AdminLoginResponseDTO(
        Long id,
        String name,
        String email,
        String role,
        Boolean isActive,
        String token) {

    public static AdminLoginResponseDTO from(Admin admin, String token) {
        return new AdminLoginResponseDTO(
                admin.getId(),
                admin.getName(),
                admin.getEmail(),
                admin.getRole(),
                admin.getIsActive(),
                token);
    }
}
