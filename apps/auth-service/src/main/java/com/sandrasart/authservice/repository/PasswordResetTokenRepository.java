package com.sandrasart.authservice.repository;

import com.sandrasart.authservice.entity.PasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

// Spring Data JPA access to the password_reset_tokens table.
// Forgot-password inserts a row, then reset-password looks it up by the emailed UUID.
// Used tokens stay in the table for audit. Reuse is blocked by the used flag.
public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {

    // POST /auth/reset-password looks up the token from the email link.
    Optional<PasswordResetToken> findByToken(String token);
}
