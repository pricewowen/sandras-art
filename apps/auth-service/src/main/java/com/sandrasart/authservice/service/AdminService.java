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

// Super admin user CRUD, create staff, disable account, BCrypt password reset
@Service
public class AdminService {

    // Only these role strings are stored on admin rows
    private static final Set<String> ALLOWED_ROLES = Set.of("ADMIN", "SUPER_ADMIN");

    private final AdminRepository adminRepository;
    // Checked so one email cannot be both admin and customer
    private final CustomerRepository customerRepository;
    // BCrypt hash on create and optional password reset
    private final PasswordEncoder passwordEncoder;

    // Wires admin persistence and password encoder
    public AdminService(
            AdminRepository adminRepository,
            CustomerRepository customerRepository,
            PasswordEncoder passwordEncoder) {
        this.adminRepository = adminRepository;
        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Full admin list for GET /admin/users
    public List<Admin> listAll() {
        return adminRepository.findAll();
    }

    // Creates staff account with BCrypt password and role
    public Admin create(CreateAdminRequest req) {
        String email = normalizeEmail(req.getEmail());
        if (email == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter your email.");
        }
        // Email must be free in both admin and customer tables
        if (adminRepository.existsByEmail(email) || customerRepository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account already uses this email.");
        }
        // Default role ADMIN when client omits role
        String role = req.getRole() != null ? req.getRole().trim().toUpperCase() : "ADMIN";
        if (!ALLOWED_ROLES.contains(role)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role must be ADMIN or SUPER_ADMIN");
        }
        Admin admin = new Admin();
        admin.setFirstName(req.getFirstName().trim());
        admin.setLastName(req.getLastName().trim());
        admin.setEmail(email);
        // Never store plain text password
        admin.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        admin.setPhone(req.getPhone().trim());
        admin.setRole(role);
        return adminRepository.save(admin);
    }

    // PATCH admin, toggle enabled or set new BCrypt password
    public Admin update(Long id, UpdateAdminRequest req) {
        Admin admin = adminRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Admin not found"));
        if (req.getEnabled() != null) {
            admin.setEnabled(req.getEnabled());
        }
        // Optional password field re-hashes when non-blank
        if (req.getPassword() != null && !req.getPassword().isBlank()) {
            admin.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        }
        admin.setUpdatedAt(LocalDateTime.now());
        return adminRepository.save(admin);
    }

    // Soft delete sets enabled false, row stays for audit
    public void delete(Long id) {
        Admin admin = adminRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Admin not found"));
        admin.setEnabled(false);
        admin.setUpdatedAt(LocalDateTime.now());
        adminRepository.save(admin);
    }

    // Same normalization as AuthController login and register
    private static String normalizeEmail(String email) {
        if (email == null) return null;
        String trimmed = email.trim().toLowerCase();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
