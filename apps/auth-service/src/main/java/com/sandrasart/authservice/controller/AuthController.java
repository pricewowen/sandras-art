package com.sandrasart.authservice.controller;

import com.sandrasart.authservice.dto.ApiResponse;
import com.sandrasart.authservice.dto.LoginRequest;
import com.sandrasart.authservice.dto.RegisterRequest;
import com.sandrasart.authservice.entity.Admin;
import com.sandrasart.authservice.entity.Customer;
import com.sandrasart.authservice.notification.EmailNotificationService;
import com.sandrasart.authservice.repository.AdminRepository;
import com.sandrasart.authservice.repository.CustomerRepository;
import com.sandrasart.security.JwtTokenService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

// REST controller for authentication — handles admin/customer login and customer registration
@RestController
@RequestMapping("/auth")
public class AuthController {

    private final JwtTokenService jwtTokenService;
    private final PasswordEncoder passwordEncoder;
    private final AdminRepository adminRepository;
    private final CustomerRepository customerRepository;
    private final EmailNotificationService emailNotificationService;

    // Injects JWT token service, password encoder, repositories, and email service
    public AuthController(JwtTokenService jwtTokenService,
                          PasswordEncoder passwordEncoder,
                          AdminRepository adminRepository,
                          CustomerRepository customerRepository,
                          EmailNotificationService emailNotificationService) {
        this.jwtTokenService = jwtTokenService;
        this.passwordEncoder = passwordEncoder;
        this.adminRepository = adminRepository;
        this.customerRepository = customerRepository;
        this.emailNotificationService = emailNotificationService;
    }

    // Registers a new customer account; returns 409 if email already exists
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<Map<String, Object>>> register(
            @Valid @RequestBody RegisterRequest req) {

        if (customerRepository.existsByEmail(req.getEmail())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(ApiResponse.error("Email already registered"));
        }

        Customer customer = new Customer();
        customer.setFirstName(req.getFirstName());
        customer.setLastName(req.getLastName());
        customer.setEmail(req.getEmail());
        customer.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        customerRepository.save(customer);

        // Send welcome email to newly registered customer
        emailNotificationService.sendWelcomeEmail(customer.getEmail(), customer.getFirstName());

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(
                        Map.of("email", customer.getEmail(), "firstName", customer.getFirstName()),
                        "Registration successful"
                ));
    }

    // Validates admin or customer credentials and returns a signed JWT with role claim
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<Map<String, Object>>> login(
            @Valid @RequestBody LoginRequest req) {

        // Check admin table first
        Optional<Admin> adminOpt = adminRepository.findByEmail(req.getEmail());
        if (adminOpt.isPresent()) {
            Admin admin = adminOpt.get();
            if (!admin.isEnabled()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Account is disabled"));
            }
            if (!passwordEncoder.matches(req.getPassword(), admin.getPasswordHash())) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Invalid email or password"));
            }
            String token = jwtTokenService.generateToken(admin.getEmail(), admin.getRole());
            return ResponseEntity.ok(ApiResponse.ok(
                    Map.of("token", token, "expiresIn", "24h", "role", admin.getRole()),
                    "Login successful"
            ));
        }

        // Check customer table
        Optional<Customer> customerOpt = customerRepository.findByEmail(req.getEmail());
        if (customerOpt.isPresent()) {
            Customer customer = customerOpt.get();
            if (!customer.isEnabled()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Account is disabled"));
            }
            if (!passwordEncoder.matches(req.getPassword(), customer.getPasswordHash())) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Invalid email or password"));
            }
            String token = jwtTokenService.generateToken(customer.getEmail(), "CUSTOMER");
            return ResponseEntity.ok(ApiResponse.ok(
                    Map.of("token", token, "expiresIn", "24h", "role", "CUSTOMER"),
                    "Login successful"
            ));
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(ApiResponse.error("Invalid email or password"));
    }
}
