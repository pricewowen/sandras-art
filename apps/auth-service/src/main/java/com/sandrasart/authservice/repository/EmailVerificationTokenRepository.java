package com.sandrasart.authservice.repository;

import com.sandrasart.authservice.entity.Customer;
import com.sandrasart.authservice.entity.EmailVerificationToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EmailVerificationTokenRepository extends JpaRepository<EmailVerificationToken, Long> {

    Optional<EmailVerificationToken> findByToken(String token);

    List<EmailVerificationToken> findByCustomerAndUsedFalse(Customer customer);
}
