package com.sandrasart.authservice.repository;

import com.sandrasart.authservice.entity.Admin;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

// Spring Data JPA access to admin table
public interface AdminRepository extends JpaRepository<Admin, Long> {

    // Login and JWT me lookup by normalized email
    Optional<Admin> findByEmail(String email);

    // Register and email change uniqueness check against staff
    boolean existsByEmail(String email);
}
