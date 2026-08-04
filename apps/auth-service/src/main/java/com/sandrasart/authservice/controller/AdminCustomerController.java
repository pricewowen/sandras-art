package com.sandrasart.authservice.controller;

import com.sandrasart.authservice.dto.UpdateCustomerAdminRequest;
import com.sandrasart.authservice.entity.Customer;
import com.sandrasart.authservice.service.CustomerService;
import com.sandrasart.common.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// Customer directory for desk admins at /admin/customers.
// SecurityConfig allows ADMIN or SUPER_ADMIN JWT role claims.
// Soft-disable and profile edits go to CustomerService, then auth_db customer rows.
@RestController
@RequestMapping("/admin/customers")
public class AdminCustomerController {

    // Business rules for list, update, and soft delete live in CustomerService.
    private final CustomerService customerService;

    // Wires customer desk management from Spring.
    public AdminCustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    // GET all customers including disabled accounts for the admin directory.
    @GetMapping
    public ApiResponse<List<Customer>> listAll() {
        return ApiResponse.ok(customerService.listAll());
    }

    // GET one customer by path id. Missing id becomes 404 via CustomerService.
    @GetMapping("/{id}")
    public ApiResponse<Customer> get(@PathVariable Long id) {
        return ApiResponse.ok(customerService.getById(id));
    }

    // PATCH enabled, optional emailVerified, and profile fields.
    // Enabled false blocks login. Unverified customers also cannot sign in until verified.
    @PatchMapping("/{id}")
    public ApiResponse<Customer> update(
            @PathVariable Long id,
            @Valid @RequestBody UpdateCustomerAdminRequest req) {
        return ApiResponse.ok(customerService.update(id, req), "Customer account updated.");
    }

    // DELETE soft-disables the customer. Row stays in auth_db for audit.
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        customerService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Customer account deleted."));
    }
}
