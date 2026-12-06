package com.example.back_end.security;

public record AuthenticatedPrincipal(
        Long id,
        String email,
        String role,
        boolean adminAccount,
        String tokenId,
        long expiresAtEpochSeconds) {
}
