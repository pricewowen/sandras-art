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
// Called from AdminCustomerController under ADMIN or SUPER_ADMIN JWT role checks.
// Soft-disabled customers fail login and live enabled checks even when a JWT is still unexpired.
@Service
public class CustomerService {

    // Customer table in auth_db. Same rows used by register, login, and account-status.
    private final CustomerRepository customerRepository;

    // Wires customer persistence for desk management routes.
    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    // GET /admin/customers. Includes disabled accounts so staff can re-enable them.
    public List<Customer> listAll() {
        return customerRepository.findAll();
    }

    // Load one customer by id. Missing id becomes 404 for the admin UI.
    public Customer getById(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found"));
    }

    // PATCH profile fields and optional enabled / emailVerified from UpdateCustomerAdminRequest.
    // Null fields mean leave the stored value unchanged. Enabled false blocks login next.
    // emailVerified true lets an enabled customer sign in without the verify-email link.
    public Customer update(Long id, UpdateCustomerAdminRequest req) {
        Customer customer = getById(id);
        // Soft disable or re-enable. Live JwtAuthFilter and internal account-status honor this.
        if (req.getEnabled() != null) {
            customer.setEnabled(req.getEnabled());
        }
        // Desk can mark verified when signup mail never arrived. Does not send welcome email.
        if (req.getEmailVerified() != null) {
            customer.setEmailVerified(req.getEmailVerified());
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

    // Soft delete sets enabled false. Row stays for audit and foreign-key history.
    // Customer cannot login after. Existing JWTs fail the next live enabled check.
    public void delete(Long id) {
        Customer customer = getById(id);
        customer.setEnabled(false);
        customer.setUpdatedAt(LocalDateTime.now());
        customerRepository.save(customer);
    }
}
