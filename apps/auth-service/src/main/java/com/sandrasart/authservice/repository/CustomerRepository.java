package com.sandrasart.authservice.repository;

import com.sandrasart.authservice.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

// JPA repository for Customer entities in auth_db
public interface CustomerRepository extends JpaRepository<Customer, Long> {

    // Finds a customer by email for login lookup
    Optional<Customer> findByEmail(String email);

    // Checks if an email is already registered
    boolean existsByEmail(String email);
}
