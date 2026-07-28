package com.sandrasart.authservice.repository;

import com.sandrasart.authservice.entity.Customer;
import com.sandrasart.authservice.entity.EmailVerificationToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

// Spring Data JPA access to the email_verification_tokens table.
// Register and resend insert rows, then verify-email consumes the emailed UUID.
// Older unused links stay valid until expiry or one succeeds, then siblings are cleared.
public interface EmailVerificationTokenRepository extends JpaRepository<EmailVerificationToken, Long> {

    // POST /auth/verify-email looks up the token from the email link.
    Optional<EmailVerificationToken> findByToken(String token);

    // Finds unused tokens to invalidate after one verify succeeds, or before issuing a resend.
    List<EmailVerificationToken> findByCustomerAndUsedFalse(Customer customer);
}
