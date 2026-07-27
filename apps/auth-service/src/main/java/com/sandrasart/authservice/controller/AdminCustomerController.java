package com.sandrasart.authservice.controller;

import com.sandrasart.authservice.dto.UpdateCustomerAdminRequest;
import com.sandrasart.authservice.entity.Customer;
import com.sandrasart.authservice.service.CustomerService;
import com.sandrasart.common.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// Customer directory for desk admins (ADMIN + SUPER_ADMIN). Soft-disable and profile edits.
@RestController
@RequestMapping("/admin/customers")
public class AdminCustomerController {

    private final CustomerService customerService;

    public AdminCustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    @GetMapping
    public ApiResponse<List<Customer>> listAll() {
        return ApiResponse.ok(customerService.listAll());
    }

    @GetMapping("/{id}")
    public ApiResponse<Customer> get(@PathVariable Long id) {
        return ApiResponse.ok(customerService.getById(id));
    }

    @PatchMapping("/{id}")
    public ApiResponse<Customer> update(
            @PathVariable Long id,
            @Valid @RequestBody UpdateCustomerAdminRequest req) {
        return ApiResponse.ok(customerService.update(id, req), "Customer account updated.");
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        customerService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok(null, "Customer account deleted."));
    }
}
