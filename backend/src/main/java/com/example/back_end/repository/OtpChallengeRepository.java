package com.example.back_end.repository;

import com.example.back_end.entity.OtpChallenge;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface OtpChallengeRepository extends JpaRepository<OtpChallenge, String> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT challenge FROM OtpChallenge challenge WHERE challenge.email = :email")
    Optional<OtpChallenge> findByEmailForUpdate(@Param("email") String email);
}
