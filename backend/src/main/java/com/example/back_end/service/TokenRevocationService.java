package com.example.back_end.service;

import com.example.back_end.entity.RevokedToken;
import com.example.back_end.repository.RevokedTokenRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
@RequiredArgsConstructor
public class TokenRevocationService {
    private final RevokedTokenRepository revokedTokenRepository;

    @Transactional(readOnly = true)
    public boolean isRevoked(String tokenId) {
        return revokedTokenRepository.existsById(tokenId);
    }

    @Transactional
    public void revoke(String tokenId, long expiresAtEpochSeconds) {
        revokedTokenRepository.save(new RevokedToken(tokenId, expiresAtEpochSeconds));
    }

    @Scheduled(fixedDelayString = "${app.security.revocation-cleanup-ms:3600000}")
    @Transactional
    public void removeExpiredRevocations() {
        revokedTokenRepository.deleteByExpiresAtEpochSecondsLessThan(Instant.now().getEpochSecond());
    }
}
