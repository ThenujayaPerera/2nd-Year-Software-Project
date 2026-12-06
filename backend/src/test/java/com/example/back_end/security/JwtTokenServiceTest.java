package com.example.back_end.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;

class JwtTokenServiceTest {
    private JwtTokenService tokenService;

    @BeforeEach
    void setUp() {
        tokenService = new JwtTokenService(
                "a-test-secret-that-is-long-enough-123",
                30);
    }

    @Test
    void parsesValidUserToken() {
        String token = tokenService.createToken(42L, "user@example.com", "USER", false);

        AuthenticatedPrincipal principal = tokenService.parseToken(token);

        assertEquals(42L, principal.id());
        assertEquals("user@example.com", principal.email());
        assertEquals("USER", principal.role());
        assertFalse(principal.adminAccount());
        org.junit.jupiter.api.Assertions.assertNotNull(principal.tokenId());
    }

    @Test
    void rejectsTamperedToken() {
        String token = tokenService.createToken(42L, "user@example.com", "USER", false);
        String[] parts = token.split("\\.");
        parts[1] = parts[1].substring(0, parts[1].length() - 1) + (parts[1].endsWith("a") ? "b" : "a");

        assertThrows(IllegalArgumentException.class, () -> tokenService.parseToken(String.join(".", parts)));
    }

    @Test
    void rejectsUserTokenWithAdministratorRole() {
        String token = tokenService.createToken(42L, "user@example.com", "ADMIN", false);

        assertThrows(IllegalArgumentException.class, () -> tokenService.parseToken(token));
    }
}
