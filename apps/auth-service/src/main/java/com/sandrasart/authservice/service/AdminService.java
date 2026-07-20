package com.sandrasart.authservice.service;

import com.sandrasart.authservice.dto.CreateAdminRequest;
import com.sandrasart.authservice.dto.UpdateAdminRequest;
import com.sandrasart.authservice.entity.Admin;
import com.sandrasart.authservice.repository.AdminRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

// Business logic for super admin user management — list, create, update, and soft delete admin accounts
@Service
public class AdminService {

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;

    // Injects admin repository and password encoder
    public AdminService(AdminRepository adminRepository, PasswordEncoder passwordEncoder) {
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Returns all admin accounts
    public List<Admin> listAll() {
        return adminRepository.findAll();
    }

    // Creates a new admin account; rejects duplicate email or username
    public Admin create(CreateAdminRequest req) {
        if (adminRepository.existsByEmail(req.getEmail())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        }
        if (adminRepository.existsByUsername(req.getUsername())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Username already taken");
        }
        Admin admin = new Admin();
        admin.setUsername(req.getUsername());
        admin.setEmail(req.getEmail());
        admin.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        admin.setPhone(req.getPhone());
        admin.setRole(req.getRole() != null ? req.getRole() : "ADMIN");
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
}