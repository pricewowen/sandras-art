package com.sandrasart.authservice.repository;

import com.sandrasart.authservice.entity.PasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

// JPA repository for PasswordResetToken entities
public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {

    // Finds a reset token by its value for validation
    Optional<PasswordResetToken> findByToken(String token);
}
