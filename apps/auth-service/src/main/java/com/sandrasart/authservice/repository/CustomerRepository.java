package com.sandrasart.authservice.repository;

import com.sandrasart.authservice.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

// Spring Data JPA access to customer table
public interface CustomerRepository extends JpaRepository<Customer, Long> {

    // Login, register conflict, and JWT me lookup by email
    Optional<Customer> findByEmail(String email);

    // Register and email change uniqueness check against customers
    boolean existsByEmail(String email);
}
