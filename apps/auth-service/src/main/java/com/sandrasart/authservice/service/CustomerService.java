package com.sandrasart.authservice.service;

import com.sandrasart.authservice.entity.Customer;
import com.sandrasart.authservice.repository.CustomerRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

// Super admin customer management. Lists all shoppers and soft-disables accounts.
// Called from AdminCustomerController under SUPER_ADMIN JWT role checks.
// Register, login, and profile flows live in AuthController, not here.
@Service
public class CustomerService {

    // Customer rows in auth_db. Soft delete only flips enabled.
    private final CustomerRepository customerRepository;

    // Wires customer persistence from Spring.
    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    // Full customer list for GET /admin/customers, including unverified and disabled.
    public List<Customer> listAll() {
        return customerRepository.findAll();
    }

    // Soft delete sets enabled false. Customer cannot login after.
    // Existing JWTs then fail JwtAuthFilter account-status until they expire.
    public void delete(Long id) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found"));
        customer.setEnabled(false);
        customer.setUpdatedAt(LocalDateTime.now());
        customerRepository.save(customer);
    }
}
