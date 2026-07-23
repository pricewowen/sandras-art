package com.sandrasart.authservice.controller;

import com.sandrasart.authservice.dto.ApiResponse;
import com.sandrasart.authservice.dto.CreateAdminRequest;
import com.sandrasart.authservice.dto.UpdateAdminRequest;
import com.sandrasart.authservice.entity.Admin;
import com.sandrasart.authservice.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// REST controller for super admin user management — SUPER_ADMIN role required
@RestController
@RequestMapping("/admin/users")
public class AdminController {

    private final AdminService adminService;

    // Injects the admin service
    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    // Returns all admin accounts — SUPER_ADMIN only
    @GetMapping
    public ApiResponse<List<Admin>> listAll() {
        return ApiResponse.ok(adminService.listAll());
    }

    // Creates a new admin account — SUPER_ADMIN only
    @PostMapping
    public ResponseEntity<ApiResponse<Admin>> create(@Valid @RequestBody CreateAdminRequest req) {
        Admin created = adminService.create(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(created, "Admin account created."));
    }

    // Disables an admin account or resets password — SUPER_ADMIN only
    @PatchMapping("/{id}")
    public ApiResponse<Admin> update(@PathVariable Long id,
                                     @Valid @RequestBody UpdateAdminRequest req) {
        return ApiResponse.ok(adminService.update(id, req), "Admin account updated.");
    }

    // Permanently deletes an admin account — SUPER_ADMIN only
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        adminService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Admin account deleted."));
    }
}
