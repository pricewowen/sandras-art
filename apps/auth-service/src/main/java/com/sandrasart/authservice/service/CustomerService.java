package com.sandrasart.authservice.service;

import com.sandrasart.authservice.dto.UpdateCustomerAdminRequest;
import com.sandrasart.authservice.entity.Customer;
import com.sandrasart.authservice.repository.CustomerRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

// Admin customer management. List, view, soft-disable, and light profile edits.
// Called from AdminCustomerController (ADMIN or SUPER_ADMIN).
@Service
public class CustomerService {

    private final CustomerRepository customerRepository;

    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    public List<Customer> listAll() {
        return customerRepository.findAll();
    }

    public Customer getById(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found"));
    }

    public Customer update(Long id, UpdateCustomerAdminRequest req) {
        Customer customer = getById(id);
        if (req.getEnabled() != null) {
            customer.setEnabled(req.getEnabled());
        }
        if (req.getFirstName() != null && !req.getFirstName().isBlank()) {
            customer.setFirstName(req.getFirstName().trim());
        }
        if (req.getLastName() != null && !req.getLastName().isBlank()) {
            customer.setLastName(req.getLastName().trim());
        }
        if (req.getPhone() != null) {
            customer.setPhone(req.getPhone().trim());
        }
        if (req.getAddressLine1() != null) {
            customer.setAddressLine1(req.getAddressLine1().trim());
        }
        if (req.getAddressLine2() != null) {
            customer.setAddressLine2(req.getAddressLine2().trim());
        }
        customer.setUpdatedAt(LocalDateTime.now());
        return customerRepository.save(customer);
    }

    // Soft delete sets enabled false. Customer cannot login after.
    public void delete(Long id) {
        Customer customer = getById(id);
        customer.setEnabled(false);
        customer.setUpdatedAt(LocalDateTime.now());
        customerRepository.save(customer);
    }
}
