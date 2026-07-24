package com.sandrasart.authservice.controller;

import com.sandrasart.common.ApiResponse;
import com.sandrasart.authservice.entity.Customer;
import com.sandrasart.authservice.service.CustomerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// Super admin customer management at /admin/customers.
// SecurityConfig requires SUPER_ADMIN role claim in the Bearer JWT.
@RestController
@RequestMapping("/admin/customers")
public class AdminCustomerController {

    // List and soft-disable logic live in CustomerService.
    private final CustomerService customerService;

    // Wires customer admin business logic from Spring.
    public AdminCustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    // GET all customer rows including unverified and disabled.
    // Goes to CustomerService.listAll, then CustomerRepository.findAll.
    @GetMapping
    public ApiResponse<List<Customer>> listAll() {
        return ApiResponse.ok(customerService.listAll());
    }

    // DELETE soft-disables customer so they cannot login.
    // Enabled false then fails JwtAuthFilter account-status even if JWT is unexpired.
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        customerService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Customer account deleted."));
    }
}
