package com.sandrasart.authservice.repository;

import com.sandrasart.authservice.entity.Customer;
import com.sandrasart.authservice.entity.EmailVerificationToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

// Spring Data JPA access to email_verification_tokens table
public interface EmailVerificationTokenRepository extends JpaRepository<EmailVerificationToken, Long> {

    // POST /auth/verify-email looks up token from email link
    Optional<EmailVerificationToken> findByToken(String token);

    // Finds unused tokens to invalidate after one verify succeeds
    List<EmailVerificationToken> findByCustomerAndUsedFalse(Customer customer);
}
