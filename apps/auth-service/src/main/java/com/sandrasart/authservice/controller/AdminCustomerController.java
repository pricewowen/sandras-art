package com.sandrasart.authservice.controller;

import com.sandrasart.authservice.dto.ApiResponse;
import com.sandrasart.authservice.entity.Customer;
import com.sandrasart.authservice.service.CustomerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// REST controller for super admin customer management — SUPER_ADMIN role required
@RestController
@RequestMapping("/admin/customers")
public class AdminCustomerController {

    private final CustomerService customerService;

    // Injects the customer service
    public AdminCustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    // Returns all customer accounts — SUPER_ADMIN only
    @GetMapping
    public ApiResponse<List<Customer>> listAll() {
        return ApiResponse.ok(customerService.listAll());
    }

    // Permanently deletes a customer account — SUPER_ADMIN only
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        customerService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Customer account deleted."));
    }
}
