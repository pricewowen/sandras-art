package com.sandrasart.authservice.controller;

import com.sandrasart.common.ApiResponse;
import com.sandrasart.authservice.dto.CreateAdminRequest;
import com.sandrasart.authservice.dto.UpdateAdminRequest;
import com.sandrasart.authservice.entity.Admin;
import com.sandrasart.authservice.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// Super admin staff CRUD at /admin/users.
// SecurityConfig requires SUPER_ADMIN role claim in the Bearer JWT.
@RestController
@RequestMapping("/admin/users")
public class AdminController {

    // Business rules for create, update, and soft delete live in AdminService.
    private final AdminService adminService;

    // Wires admin business logic from Spring.
    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    // GET manageable ADMIN staff including disabled accounts. SUPER_ADMIN rows are omitted.
    @GetMapping
    public ApiResponse<List<Admin>> listAll() {
        return ApiResponse.ok(adminService.listAll());
    }

    // GET one staff row by path id. SUPER_ADMIN targets become 404 so they stay hidden.
    @GetMapping("/{id}")
    public ApiResponse<Admin> get(@PathVariable Long id) {
        return ApiResponse.ok(adminService.getById(id));
    }

    // POST new staff account. Body becomes CreateAdminRequest, then BCrypt hash in AdminService.
    @PostMapping
    public ResponseEntity<ApiResponse<Admin>> create(@Valid @RequestBody CreateAdminRequest req) {
        Admin created = adminService.create(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(created, "Admin account created."));
    }

    // PATCH enabled flag or optional password reset by path id.
    // Password field, when present, becomes a new BCrypt hash.
    @PatchMapping("/{id}")
    public ApiResponse<Admin> update(@PathVariable Long id,
                                     @Valid @RequestBody UpdateAdminRequest req) {
        return ApiResponse.ok(adminService.update(id, req), "Admin account updated.");
    }

    // DELETE soft-disables admin. Row stays in auth_db for audit.
    // Enabled false then rejects login and JwtAuthFilter account-status checks.
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        adminService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Admin account deleted."));
    }
}
