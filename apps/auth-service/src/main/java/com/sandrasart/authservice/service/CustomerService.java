package com.sandrasart.authservice.service;

import com.sandrasart.authservice.entity.Customer;
import com.sandrasart.authservice.repository.CustomerRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

// Business logic for super admin customer management — list and soft delete customer accounts
@Service
public class CustomerService {

    private final CustomerRepository customerRepository;

    // Injects customer repository
    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    // Returns all customer accounts
    public List<Customer> listAll() {
        return customerRepository.findAll();
    }

    // Soft deletes a customer account by setting enabled to false — returns 404 if not found
    public void delete(Long id) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found"));
        customer.setEnabled(false);
        customer.setUpdatedAt(LocalDateTime.now());
        customerRepository.save(customer);
    }
}