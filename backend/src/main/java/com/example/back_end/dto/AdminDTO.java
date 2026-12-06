package com.example.back_end.dto;

import com.example.back_end.entity.Admin;

import java.time.LocalDateTime;

public record AdminDTO(
        Long id,
        String name,
        String email,
        String role,
        Boolean isActive,
        LocalDateTime createdAt) {

    public static AdminDTO from(Admin admin) {
        return new AdminDTO(
                admin.getId(),
                admin.getName(),
                admin.getEmail(),
                admin.getRole(),
                admin.getIsActive(),
                admin.getCreatedAt());
    }
}
