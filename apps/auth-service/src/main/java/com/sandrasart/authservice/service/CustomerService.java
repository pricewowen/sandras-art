package com.sandrasart.authservice.service;

import com.sandrasart.authservice.entity.Customer;
import com.sandrasart.authservice.repository.CustomerRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

// Super admin customer management, list all and soft disable accounts
@Service
public class CustomerService {

    private final CustomerRepository customerRepository;

    // Wires customer persistence
    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    // Full customer list for GET /admin/customers
    public List<Customer> listAll() {
        return customerRepository.findAll();
    }

    // Soft delete sets enabled false, customer cannot login after
    public void delete(Long id) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found"));
        customer.setEnabled(false);
        customer.setUpdatedAt(LocalDateTime.now());
        customerRepository.save(customer);
    }
}
