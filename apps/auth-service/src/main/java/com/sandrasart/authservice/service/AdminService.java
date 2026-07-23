package com.sandrasart.authservice.service;

import com.sandrasart.authservice.dto.CreateAdminRequest;
import com.sandrasart.authservice.dto.UpdateAdminRequest;
import com.sandrasart.authservice.entity.Admin;
import com.sandrasart.authservice.repository.AdminRepository;
import com.sandrasart.authservice.repository.CustomerRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

// Business logic for super admin user management — list, create, update, and soft delete admin accounts
@Service
public class AdminService {

    private static final Set<String> ALLOWED_ROLES = Set.of("ADMIN", "SUPER_ADMIN");

    private final AdminRepository adminRepository;
    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;

    // Injects admin repository, customer repository, and password encoder
    public AdminService(
            AdminRepository adminRepository,
            CustomerRepository customerRepository,
            PasswordEncoder passwordEncoder) {
        this.adminRepository = adminRepository;
        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Returns all admin accounts
    public List<Admin> listAll() {
        return adminRepository.findAll();
    }

    // Creates a new admin account; rejects duplicate email (admin or customer) and invalid roles
    public Admin create(CreateAdminRequest req) {
        String email = normalizeEmail(req.getEmail());
        if (email == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter your email.");
        }
        if (adminRepository.existsByEmail(email) || customerRepository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account already uses this email.");
        }
        String role = req.getRole() != null ? req.getRole().trim().toUpperCase() : "ADMIN";
        if (!ALLOWED_ROLES.contains(role)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role must be ADMIN or SUPER_ADMIN");
        }
        Admin admin = new Admin();
        admin.setFirstName(req.getFirstName().trim());
        admin.setLastName(req.getLastName().trim());
        admin.setEmail(email);
        admin.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        admin.setPhone(req.getPhone().trim());
        admin.setRole(role);
        return adminRepository.save(admin);
    }

    // Updates an admin account — disables account or resets password
    public Admin update(Long id, UpdateAdminRequest req) {
        Admin admin = adminRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Admin not found"));
        if (req.getEnabled() != null) {
            admin.setEnabled(req.getEnabled());
        }
        if (req.getPassword() != null && !req.getPassword().isBlank()) {
            admin.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        }
        admin.setUpdatedAt(LocalDateTime.now());
        return adminRepository.save(admin);
    }

    // Soft deletes an admin account by setting enabled to false — returns 404 if not found
    public void delete(Long id) {
        Admin admin = adminRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Admin not found"));
        admin.setEnabled(false);
        admin.setUpdatedAt(LocalDateTime.now());
        adminRepository.save(admin);
    }

    private static String normalizeEmail(String email) {
        if (email == null) return null;
        String trimmed = email.trim().toLowerCase();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
