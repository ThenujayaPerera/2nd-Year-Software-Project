package com.example.back_end.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "revoked_tokens", indexes = {
        @Index(name = "idx_revoked_tokens_expiry", columnList = "expires_at_epoch_seconds")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
public class RevokedToken {
    @Id
    @Column(name = "token_id", nullable = false, length = 36)
    private String tokenId;

    @Column(name = "expires_at_epoch_seconds", nullable = false)
    private long expiresAtEpochSeconds;
}
