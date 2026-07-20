package com.sandrasart.authservice.controller;

import com.sandrasart.authservice.dto.ApiResponse;
import com.sandrasart.authservice.dto.ForgotPasswordRequest;
import com.sandrasart.authservice.dto.LoginRequest;
import com.sandrasart.authservice.dto.RegisterRequest;
import com.sandrasart.authservice.dto.ResetPasswordRequest;
import com.sandrasart.authservice.entity.Admin;
import com.sandrasart.authservice.entity.Customer;
import com.sandrasart.authservice.entity.PasswordResetToken;
import com.sandrasart.authservice.notification.EmailNotificationService;
import com.sandrasart.authservice.repository.AdminRepository;
import com.sandrasart.authservice.repository.CustomerRepository;
import com.sandrasart.authservice.repository.PasswordResetTokenRepository;
import com.sandrasart.security.JwtTokenService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

// REST controller for authentication — handles admin/customer login, registration, and password reset
@RestController
@RequestMapping("/auth")
public class AuthController {

    private final JwtTokenService jwtTokenService;
    private final PasswordEncoder passwordEncoder;
    private final AdminRepository adminRepository;
    private final CustomerRepository customerRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final EmailNotificationService emailNotificationService;

    // Injects all dependencies
    public AuthController(JwtTokenService jwtTokenService,
                          PasswordEncoder passwordEncoder,
                          AdminRepository adminRepository,
                          CustomerRepository customerRepository,
                          PasswordResetTokenRepository passwordResetTokenRepository,
                          EmailNotificationService emailNotificationService) {
        this.jwtTokenService = jwtTokenService;
        this.passwordEncoder = passwordEncoder;
        this.adminRepository = adminRepository;
        this.customerRepository = customerRepository;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.emailNotificationService = emailNotificationService;
    }

    // Registers a new customer account only (not admin). Returns 409 if email is taken.
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<Map<String, Object>>> register(
            @Valid @RequestBody RegisterRequest req) {

        String email = normalizeEmail(req.getEmail());
        if (email == null) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Email is required"));
        }

        // Public signup never creates admin accounts; block emails already used by staff.
        if (adminRepository.existsByEmail(email) || customerRepository.existsByEmail(email)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(ApiResponse.error("Email already registered"));
        }

        Customer customer = new Customer();
        customer.setFirstName(req.getFirstName().trim());
        customer.setLastName(req.getLastName().trim());
        customer.setEmail(email);
        customer.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        customer.setEnabled(true);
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

        String email = normalizeEmail(req.getEmail());
        if (email == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Invalid email or password"));
        }

        // Check admin table first
        Optional<Admin> adminOpt = adminRepository.findByEmail(email);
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
        Optional<Customer> customerOpt = customerRepository.findByEmail(email);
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

    // Generates a password reset token and sends reset email — always returns 200 to prevent email enumeration
    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponse<Void>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest req) {

        String email = normalizeEmail(req.getEmail());
        if (email == null) {
            return ResponseEntity.ok(ApiResponse.ok(null, "If an account exists with this email, a reset link has been sent."));
        }

        Optional<Customer> customerOpt = customerRepository.findByEmail(email);
        if (customerOpt.isPresent()) {
            Customer customer = customerOpt.get();

            // Generate unique reset token valid for 1 hour
            String token = UUID.randomUUID().toString();
            PasswordResetToken resetToken = new PasswordResetToken();
            resetToken.setCustomer(customer);
            resetToken.setToken(token);
            resetToken.setExpiresAt(LocalDateTime.now().plusHours(1));
            passwordResetTokenRepository.save(resetToken);

            // Send password reset email
            emailNotificationService.sendPasswordResetEmail(customer.getEmail(), customer.getFirstName(), token);
        }

        // Always return 200 to prevent email enumeration attacks
        return ResponseEntity.ok(ApiResponse.ok(null, "If an account exists with this email, a reset link has been sent."));
    }

    // Resets customer password using a valid reset token
    @PostMapping("/reset-password")
    public ResponseEntity<ApiResponse<Void>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest req) {

        Optional<PasswordResetToken> tokenOpt = passwordResetTokenRepository.findByToken(req.getToken());

        if (tokenOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Invalid or expired reset token"));
        }

        PasswordResetToken resetToken = tokenOpt.get();

        if (resetToken.isUsed()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Reset token has already been used"));
        }

        if (resetToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Reset token has expired"));
        }

        // Update customer password and mark token as used
        Customer customer = resetToken.getCustomer();
        customer.setPasswordHash(passwordEncoder.encode(req.getNewPassword()));
        customerRepository.save(customer);

        resetToken.setUsed(true);
        passwordResetTokenRepository.save(resetToken);

        return ResponseEntity.ok(ApiResponse.ok(null, "Password reset successful"));
    }

    private static String normalizeEmail(String email) {
        if (email == null) return null;
        String trimmed = email.trim().toLowerCase();
        return trimmed.isEmpty() ? null : trimmed;
    }
}