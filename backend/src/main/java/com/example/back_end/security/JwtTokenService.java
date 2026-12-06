package com.example.back_end.security;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class JwtTokenService {
    private static final String HEADER = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9";
    private static final String HMAC_ALGORITHM = "HmacSHA256";

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final byte[] secret;
    private final long expirationSeconds;

    public JwtTokenService(
            @Value("${app.security.jwt-secret:}") String secret,
            @Value("${app.security.jwt-expiration-minutes:30}") long expirationMinutes) {
        if (secret == null || secret.getBytes(StandardCharsets.UTF_8).length < 32) {
            throw new IllegalStateException("JWT_SECRET must be configured with at least 32 bytes.");
        }
        if (expirationMinutes < 1) {
            throw new IllegalStateException("JWT_EXPIRATION_MINUTES must be at least 1.");
        }

        this.secret = secret.getBytes(StandardCharsets.UTF_8);
        this.expirationSeconds = Math.multiplyExact(expirationMinutes, 60);
    }

    public String createToken(Long id, String email, String role, boolean adminAccount) {
        long now = Instant.now().getEpochSecond();
        Map<String, Object> claims = new HashMap<>();
        claims.put("sub", email);
        claims.put("id", id);
        claims.put("role", role);
        claims.put("admin", adminAccount);
        claims.put("jti", UUID.randomUUID().toString());
        claims.put("iat", now);
        claims.put("exp", now + expirationSeconds);

        try {
            String payload = Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(objectMapper.writeValueAsBytes(claims));
            String unsignedToken = HEADER + "." + payload;
            return unsignedToken + "." + Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(sign(unsignedToken));
        } catch (Exception e) {
            throw new IllegalStateException("Unable to create authentication token.", e);
        }
    }

    public AuthenticatedPrincipal parseToken(String token) {
        try {
            String[] parts = token.split("\\.", -1);
            if (parts.length != 3 || !HEADER.equals(parts[0])) {
                throw new IllegalArgumentException("Invalid bearer token.");
            }

            byte[] providedSignature = Base64.getUrlDecoder().decode(parts[2]);
            byte[] expectedSignature = sign(parts[0] + "." + parts[1]);
            if (!MessageDigest.isEqual(expectedSignature, providedSignature)) {
                throw new IllegalArgumentException("Invalid bearer token.");
            }

            byte[] payload = Base64.getUrlDecoder().decode(parts[1]);
            Map<String, Object> claims = objectMapper.readValue(payload, new TypeReference<>() {});
            long expiration = ((Number) claims.get("exp")).longValue();
            if (expiration <= Instant.now().getEpochSecond()) {
                throw new IllegalArgumentException("Bearer token has expired.");
            }

            Long id = ((Number) claims.get("id")).longValue();
            String email = (String) claims.get("sub");
            String role = (String) claims.get("role");
            String tokenId = (String) claims.get("jti");
            boolean adminAccount = Boolean.TRUE.equals(claims.get("admin"));
            if (id == null || email == null || email.isBlank() || role == null || role.isBlank()
                    || tokenId == null || tokenId.isBlank()) {
                throw new IllegalArgumentException("Invalid bearer token.");
            }
            if (!adminAccount && !"USER".equals(role)) {
                throw new IllegalArgumentException("Invalid bearer token.");
            }
            if (adminAccount && !("ADMIN".equals(role) || "SUPER_ADMIN".equals(role))) {
                throw new IllegalArgumentException("Invalid bearer token.");
            }

            return new AuthenticatedPrincipal(id, email, role, adminAccount, tokenId, expiration);
        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid bearer token.", e);
        }
    }

    private byte[] sign(String value) throws Exception {
        Mac mac = Mac.getInstance(HMAC_ALGORITHM);
        mac.init(new SecretKeySpec(secret, HMAC_ALGORITHM));
        return mac.doFinal(value.getBytes(StandardCharsets.US_ASCII));
    }
}
