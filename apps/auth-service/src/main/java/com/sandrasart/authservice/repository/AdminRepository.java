package com.sandrasart.authservice.repository;

import com.sandrasart.authservice.entity.Admin;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

// JPA repository for Admin entities in auth_db
public interface AdminRepository extends JpaRepository<Admin, Long> {

    // Finds an admin by email address for login lookup
    Optional<Admin> findByEmail(String email);

    // Checks if an email is already registered
    boolean existsByEmail(String email);

    // Checks if a username is already taken
    boolean existsByUsername(String username);
}
