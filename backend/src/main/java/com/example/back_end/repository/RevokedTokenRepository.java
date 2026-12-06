package com.example.back_end.repository;

import com.example.back_end.entity.RevokedToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RevokedTokenRepository extends JpaRepository<RevokedToken, String> {
    long deleteByExpiresAtEpochSecondsLessThan(long epochSeconds);
}
