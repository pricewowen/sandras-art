package com.sandrasart.authservice.security;

import com.sandrasart.authservice.entity.Admin;
import com.sandrasart.authservice.entity.Customer;
import com.sandrasart.authservice.repository.AdminRepository;
import com.sandrasart.authservice.repository.CustomerRepository;
import com.sandrasart.security.AccountStatusChecker;

import java.util.Locale;
import java.util.Optional;

/**
 * Auth-service local enabled check against admin and customer tables.
 */
public class DatabaseAccountStatusChecker implements AccountStatusChecker {

    private final AdminRepository adminRepository;
    private final CustomerRepository customerRepository;

    public DatabaseAccountStatusChecker(
            AdminRepository adminRepository,
            CustomerRepository customerRepository) {
        this.adminRepository = adminRepository;
        this.customerRepository = customerRepository;
    }

    @Override
    public boolean isAccountEnabled(String email) {
        if (email == null || email.isBlank()) {
            return false;
        }
        String normalized = email.trim().toLowerCase(Locale.ROOT);
        Optional<Admin> admin = adminRepository.findByEmail(normalized);
        if (admin.isEmpty()) {
            admin = adminRepository.findByEmail(email.trim());
        }
        if (admin.isPresent()) {
            return admin.get().isEnabled();
        }
        Optional<Customer> customer = customerRepository.findByEmail(normalized);
        if (customer.isEmpty()) {
            customer = customerRepository.findByEmail(email.trim());
        }
        return customer.map(Customer::isEnabled).orElse(false);
    }
}
