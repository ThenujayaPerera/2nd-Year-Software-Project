package com.example.back_end.service;

import com.example.back_end.entity.RevokedToken;
import com.example.back_end.repository.RevokedTokenRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class TokenRevocationServiceTest {
    @Mock
    private RevokedTokenRepository revokedTokenRepository;

    private TokenRevocationService tokenRevocationService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        tokenRevocationService = new TokenRevocationService(revokedTokenRepository);
    }

    @Test
    void revokeStoresTokenIdAndExpiry() {
        tokenRevocationService.revoke("token-id", 1_800_000_000L);

        verify(revokedTokenRepository).save(new RevokedToken("token-id", 1_800_000_000L));
    }

    @Test
    void revokedTokenIsReportedAsRevoked() {
        when(revokedTokenRepository.existsById("token-id")).thenReturn(true);

        assertTrue(tokenRevocationService.isRevoked("token-id"));
    }
}
