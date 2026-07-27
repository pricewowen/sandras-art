package com.sandrasart.authservice.repository;

import com.sandrasart.authservice.entity.Admin;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

// Spring Data JPA access to the admin table in auth_db.
// Used by AuthController, AdminService, and DatabaseAccountStatusChecker.
// Login checks admin before customer so the same email cannot authenticate as both.
public interface AdminRepository extends JpaRepository<Admin, Long> {

    // Login and JWT /auth/me lookup by normalized email. Checked before customer at login.
    Optional<Admin> findByEmail(String email);

    // Register, create-admin, and email-change uniqueness check against staff emails.
    boolean existsByEmail(String email);
}
