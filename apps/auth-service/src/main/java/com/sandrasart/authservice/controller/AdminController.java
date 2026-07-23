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

// Super admin staff CRUD at /admin/users, requires SUPER_ADMIN JWT role
@RestController
@RequestMapping("/admin/users")
public class AdminController {

    private final AdminService adminService;

    // Wires admin business logic
    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    // GET all admin rows including disabled accounts
    @GetMapping
    public ApiResponse<List<Admin>> listAll() {
        return ApiResponse.ok(adminService.listAll());
    }

    // POST new staff account with BCrypt password
    @PostMapping
    public ResponseEntity<ApiResponse<Admin>> create(@Valid @RequestBody CreateAdminRequest req) {
        Admin created = adminService.create(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(created, "Admin account created."));
    }

    // PATCH enabled flag or optional password reset
    @PatchMapping("/{id}")
    public ApiResponse<Admin> update(@PathVariable Long id,
                                     @Valid @RequestBody UpdateAdminRequest req) {
        return ApiResponse.ok(adminService.update(id, req), "Admin account updated.");
    }

    // DELETE soft-disables admin, does not remove database row
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        adminService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Admin account deleted."));
    }
}
