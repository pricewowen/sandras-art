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

// Super admin user CRUD. Creates staff, toggles enabled, and BCrypt password reset.
// Called from AdminController under SUPER_ADMIN JWT role checks.
// SUPER_ADMIN rows are never listed or edited here. Only ADMIN staff and customers are managed.
@Service
public class AdminService {

    // Create and store only regular ADMIN. SUPER_ADMIN accounts are not desk-managed.
    private static final String MANAGEABLE_ROLE = "ADMIN";
    private static final String SUPER_ROLE = "SUPER_ADMIN";

    private final AdminRepository adminRepository;
    // Checked so one email cannot be both admin and customer across auth_db.
    private final CustomerRepository customerRepository;
    // BCrypt hash on create and optional password reset from UpdateAdminRequest.
    private final PasswordEncoder passwordEncoder;

    // Wires admin persistence, customer uniqueness check, and password encoder.
    public AdminService(
            AdminRepository adminRepository,
            CustomerRepository customerRepository,
            PasswordEncoder passwordEncoder) {
        this.adminRepository = adminRepository;
        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Desk staff list for GET /admin/users. SUPER_ADMIN rows are omitted.
    public List<Admin> listAll() {
        return adminRepository.findAll().stream()
                .filter(admin -> !isSuperAdmin(admin))
                .toList();
    }

    // Load one staff row. SUPER_ADMIN targets are hidden from desk management.
    public Admin getById(Long id) {
        Admin admin = adminRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Admin not found"));
        rejectIfSuperAdmin(admin);
        return admin;
    }

    // Creates ADMIN staff only. Role in the request is ignored so SUPER_ADMIN cannot be created here.
    // Email is normalized, then uniqueness is checked in both tables, then row is saved.
    public Admin create(CreateAdminRequest req) {
        String email = normalizeEmail(req.getEmail());
        if (email == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter your email.");
        }
        // Email must be free in both admin and customer tables.
        if (adminRepository.existsByEmail(email) || customerRepository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account already uses this email.");
        }
        Admin admin = new Admin();
        admin.setFirstName(req.getFirstName().trim());
        admin.setLastName(req.getLastName().trim());
        admin.setEmail(email);
        // Never store plain text password. Hash goes to password_hash column.
        admin.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        admin.setPhone(req.getPhone().trim());
        admin.setRole(MANAGEABLE_ROLE);
        return adminRepository.save(admin);
    }

    // PATCH admin profile, enabled flag, and/or optional password reset.
    // SUPER_ADMIN targets cannot be changed from this desk.
    public Admin update(Long id, UpdateAdminRequest req) {
        Admin admin = getById(id);
        if (req.getEnabled() != null) {
            admin.setEnabled(req.getEnabled());
        }
        if (req.getFirstName() != null && !req.getFirstName().isBlank()) {
            admin.setFirstName(req.getFirstName().trim());
        }
        if (req.getLastName() != null && !req.getLastName().isBlank()) {
            admin.setLastName(req.getLastName().trim());
        }
        if (req.getPhone() != null) {
            admin.setPhone(req.getPhone().trim());
        }
        if (req.getPassword() != null && !req.getPassword().isBlank()) {
            admin.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        }
        admin.setUpdatedAt(LocalDateTime.now());
        return adminRepository.save(admin);
    }

    // Soft delete sets enabled false. Row stays for audit and foreign-key history.
    // SUPER_ADMIN targets cannot be soft-deleted from this desk.
    public void delete(Long id) {
        Admin admin = getById(id);
        admin.setEnabled(false);
        admin.setUpdatedAt(LocalDateTime.now());
        adminRepository.save(admin);
    }

    // True when the row is SUPER_ADMIN. Those accounts are never desk-managed here.
    private static boolean isSuperAdmin(Admin admin) {
        return admin.getRole() != null && SUPER_ROLE.equalsIgnoreCase(admin.getRole().trim());
    }

    // Hides SUPER_ADMIN from get, update, and delete. Same 404 as a missing id.
    private static void rejectIfSuperAdmin(Admin admin) {
        if (isSuperAdmin(admin)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Admin not found");
        }
    }

    // Same normalization as AuthController login and register (trim, lowercase).
    private static String normalizeEmail(String email) {
        if (email == null) return null;
        String trimmed = email.trim().toLowerCase();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
