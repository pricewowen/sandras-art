package com.sandrasart.authservice.service;

import com.sandrasart.authservice.entity.Customer;
import com.sandrasart.authservice.repository.CustomerRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

// Business logic for super admin customer management — list and delete customer accounts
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

    // Permanently deletes a customer account by ID — returns 404 if not found
    public void delete(Long id) {
        if (!customerRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found");
        }
        customerRepository.deleteById(id);
    }
}
