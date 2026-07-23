package com.sandrasart.authservice.controller;

import com.sandrasart.authservice.dto.ApiResponse;
import com.sandrasart.authservice.entity.Customer;
import com.sandrasart.authservice.service.CustomerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// Super admin customer management at /admin/customers, requires SUPER_ADMIN JWT role
@RestController
@RequestMapping("/admin/customers")
public class AdminCustomerController {

    private final CustomerService customerService;

    // Wires customer admin business logic
    public AdminCustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    // GET all customer rows including unverified and disabled
    @GetMapping
    public ApiResponse<List<Customer>> listAll() {
        return ApiResponse.ok(customerService.listAll());
    }

    // DELETE soft-disables customer so they cannot login
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        customerService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Customer account deleted."));
    }
}
