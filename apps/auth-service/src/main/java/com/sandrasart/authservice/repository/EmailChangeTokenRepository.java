package com.sandrasart.authservice.repository;

import com.sandrasart.authservice.entity.Admin;
import com.sandrasart.authservice.entity.Customer;
import com.sandrasart.authservice.entity.EmailChangeToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

// Spring Data JPA access to email_change_tokens table
public interface EmailChangeTokenRepository extends JpaRepository<EmailChangeToken, Long> {

    // POST /auth/confirm-email-change looks up token from new inbox link
    Optional<EmailChangeToken> findByToken(String token);

    // Cancels older pending change tokens when customer requests again
    List<EmailChangeToken> findByCustomerAndUsedFalse(Customer customer);

    // Cancels older pending change tokens when admin requests again
    List<EmailChangeToken> findByAdminAndUsedFalse(Admin admin);
}
