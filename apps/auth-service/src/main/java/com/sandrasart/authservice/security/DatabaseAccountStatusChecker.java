package com.sandrasart.authservice.security;

import com.sandrasart.authservice.entity.Admin;
import com.sandrasart.authservice.entity.Customer;
import com.sandrasart.authservice.repository.AdminRepository;
import com.sandrasart.authservice.repository.CustomerRepository;
import com.sandrasart.security.AccountStatusChecker;

import java.util.Locale;
import java.util.Optional;

// Auth-service local enabled check against admin and customer tables in auth_db.
// Used by JwtAuthFilter after JWT signature validation, and by InternalAccountStatusController.
// Soft-disabled accounts (enabled false) fail even when the JWT is still unexpired.
// Peer microservices call /auth/internal/account-status instead of importing this class.
public class DatabaseAccountStatusChecker implements AccountStatusChecker {

    // Staff rows checked first. Same email cannot exist in both tables.
    private final AdminRepository adminRepository;
    // Shopper rows checked when no admin matched.
    private final CustomerRepository customerRepository;

    // Wires admin and customer repositories for enabled lookups.
    public DatabaseAccountStatusChecker(
            AdminRepository adminRepository,
            CustomerRepository customerRepository) {
        this.adminRepository = adminRepository;
        this.customerRepository = customerRepository;
    }

    // Returns true when the email belongs to an enabled admin or customer.
    // Unknown emails become false so stale JWT subjects are rejected.
    @Override
    public boolean isAccountEnabled(String email) {
        if (email == null || email.isBlank()) {
            return false;
        }
        // Prefer lowercase match. Repos store emails normalized on write.
        String normalized = email.trim().toLowerCase(Locale.ROOT);
        Optional<Admin> admin = adminRepository.findByEmail(normalized);
        // Fallback trimmed original covers any legacy rows that were not lowercased.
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
        // No row found becomes false (deny). Soft-disabled customer also becomes false.
        return customer.map(Customer::isEnabled).orElse(false);
    }
}
