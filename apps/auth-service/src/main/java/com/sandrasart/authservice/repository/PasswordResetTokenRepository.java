package com.sandrasart.authservice.repository;

import com.sandrasart.authservice.entity.PasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

// Spring Data JPA access to password_reset_tokens table
public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {

    // POST /auth/reset-password looks up token from email link
    Optional<PasswordResetToken> findByToken(String token);
}
