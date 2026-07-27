package com.sandrasart.authservice.repository;

import com.sandrasart.authservice.entity.Admin;
import com.sandrasart.authservice.entity.Customer;
import com.sandrasart.authservice.entity.EmailChangeToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

// Spring Data JPA access to the email_change_tokens table.
// Request-email-change inserts a row, then confirm-email-change applies newEmail from the link.
// Pending unused tokens for the same account are marked used when a newer request is made.
public interface EmailChangeTokenRepository extends JpaRepository<EmailChangeToken, Long> {

    // POST /auth/confirm-email-change looks up the token from the new inbox link.
    Optional<EmailChangeToken> findByToken(String token);

    // Cancels older pending change tokens when a customer requests again.
    List<EmailChangeToken> findByCustomerAndUsedFalse(Customer customer);

    // Cancels older pending change tokens when an admin requests again.
    List<EmailChangeToken> findByAdminAndUsedFalse(Admin admin);
}
