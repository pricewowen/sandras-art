package com.sandrasart.authservice.repository;

import com.sandrasart.authservice.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

// Spring Data JPA access to the customer table in auth_db.
// Used by AuthController, CustomerService, and DatabaseAccountStatusChecker.
// Email lookups expect lowercase normalized addresses written by the service layer.
public interface CustomerRepository extends JpaRepository<Customer, Long> {

    // Login, JWT /auth/me lookup, forgot-password, and resend-verification by email.
    Optional<Customer> findByEmail(String email);

    // Register and email-change uniqueness check against existing customers.
    boolean existsByEmail(String email);
}
