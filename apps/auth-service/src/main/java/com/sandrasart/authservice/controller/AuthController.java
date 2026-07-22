package com.sandrasart.authservice.controller;

import com.sandrasart.authservice.dto.ApiResponse;
import com.sandrasart.authservice.dto.ChangePasswordRequest;
import com.sandrasart.authservice.dto.ConfirmEmailChangeRequest;
import com.sandrasart.authservice.dto.ForgotPasswordRequest;
import com.sandrasart.authservice.dto.LoginRequest;
import com.sandrasart.authservice.dto.RegisterRequest;
import com.sandrasart.authservice.dto.RequestEmailChangeRequest;
import com.sandrasart.authservice.dto.ResendVerificationRequest;
import com.sandrasart.authservice.dto.ResetPasswordRequest;
import com.sandrasart.authservice.dto.UpdateProfileRequest;
import com.sandrasart.authservice.dto.VerifyEmailRequest;
import com.sandrasart.authservice.entity.Admin;
import com.sandrasart.authservice.entity.Customer;
import com.sandrasart.authservice.entity.EmailChangeToken;
import com.sandrasart.authservice.entity.EmailVerificationToken;
import com.sandrasart.authservice.entity.PasswordResetToken;
import com.sandrasart.authservice.notification.EmailNotificationService;
import com.sandrasart.authservice.repository.AdminRepository;
import com.sandrasart.authservice.repository.CustomerRepository;
import com.sandrasart.authservice.repository.EmailChangeTokenRepository;
import com.sandrasart.authservice.repository.EmailVerificationTokenRepository;
import com.sandrasart.authservice.repository.PasswordResetTokenRepository;
import com.sandrasart.security.JwtTokenService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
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
    private final EmailChangeTokenRepository emailChangeTokenRepository;
    private final EmailVerificationTokenRepository emailVerificationTokenRepository;
    private final EmailNotificationService emailNotificationService;

    // Injects all dependencies
    public AuthController(JwtTokenService jwtTokenService,
                          PasswordEncoder passwordEncoder,
                          AdminRepository adminRepository,
                          CustomerRepository customerRepository,
                          PasswordResetTokenRepository passwordResetTokenRepository,
                          EmailChangeTokenRepository emailChangeTokenRepository,
                          EmailVerificationTokenRepository emailVerificationTokenRepository,
                          EmailNotificationService emailNotificationService) {
        this.jwtTokenService = jwtTokenService;
        this.passwordEncoder = passwordEncoder;
        this.adminRepository = adminRepository;
        this.customerRepository = customerRepository;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.emailChangeTokenRepository = emailChangeTokenRepository;
        this.emailVerificationTokenRepository = emailVerificationTokenRepository;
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
        customer.setEmailVerified(false);
        customerRepository.save(customer);

        issueSignupVerification(customer, false);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(
                        Map.of("email", customer.getEmail(), "firstName", customer.getFirstName()),
                        "Check your email to verify your account before signing in."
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
            if (!customer.isEmailVerified()) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(
                                "Please verify your email before signing in. Check your inbox for the link."));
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

    // Returns the signed-in customer or admin profile (JWT required).
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<Map<String, Object>>> me(Authentication authentication) {
        String email = authenticationEmail(authentication);
        if (email == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Unauthorized"));
        }

        Optional<Admin> adminOpt = adminRepository.findByEmail(email);
        if (adminOpt.isPresent()) {
            Admin admin = adminOpt.get();
            if (!admin.isEnabled()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Account is disabled"));
            }
            Map<String, Object> data = new LinkedHashMap<>();
            data.put("role", admin.getRole());
            data.put("email", admin.getEmail());
            data.put("firstName", admin.getFirstName());
            data.put("lastName", admin.getLastName());
            data.put("phone", admin.getPhone());
            return ResponseEntity.ok(ApiResponse.ok(data));
        }

        Optional<Customer> customerOpt = customerRepository.findByEmail(email);
        if (customerOpt.isPresent()) {
            Customer customer = customerOpt.get();
            if (!customer.isEnabled()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Account is disabled"));
            }
            return ResponseEntity.ok(ApiResponse.ok(customerProfileMap(customer)));
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(ApiResponse.error("Unauthorized"));
    }

    // Updates profile fields for the signed-in user. Email is never changed here.
    @PatchMapping("/me")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateMe(
            Authentication authentication,
            @Valid @RequestBody UpdateProfileRequest req) {
        String email = authenticationEmail(authentication);
        if (email == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Unauthorized"));
        }

        Optional<Admin> adminOpt = adminRepository.findByEmail(email);
        if (adminOpt.isPresent()) {
            Admin admin = adminOpt.get();
            if (!admin.isEnabled()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Account is disabled"));
            }

            if (req.getFirstName() != null) {
                String firstName = req.getFirstName().trim();
                if (firstName.isEmpty()) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error("First name is required"));
                }
                admin.setFirstName(firstName);
            }
            if (req.getLastName() != null) {
                String lastName = req.getLastName().trim();
                if (lastName.isEmpty()) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error("Last name is required"));
                }
                admin.setLastName(lastName);
            }
            if (req.getPhone() != null) {
                String phone = req.getPhone().trim();
                if (phone.isEmpty()) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error("Phone is required"));
                }
                admin.setPhone(phone);
            }
            admin.setUpdatedAt(LocalDateTime.now());
            adminRepository.save(admin);

            Map<String, Object> data = new LinkedHashMap<>();
            data.put("role", admin.getRole());
            data.put("email", admin.getEmail());
            data.put("firstName", admin.getFirstName());
            data.put("lastName", admin.getLastName());
            data.put("phone", admin.getPhone());
            return ResponseEntity.ok(ApiResponse.ok(data, "Profile updated"));
        }

        Optional<Customer> customerOpt = customerRepository.findByEmail(email);
        if (customerOpt.isPresent()) {
            Customer customer = customerOpt.get();
            if (!customer.isEnabled()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Account is disabled"));
            }

            if (req.getFirstName() != null) {
                String firstName = req.getFirstName().trim();
                if (firstName.isEmpty()) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error("First name is required"));
                }
                customer.setFirstName(firstName);
            }
            if (req.getLastName() != null) {
                String lastName = req.getLastName().trim();
                if (lastName.isEmpty()) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error("Last name is required"));
                }
                customer.setLastName(lastName);
            }
            if (req.getPhone() != null) {
                customer.setPhone(blankToNull(req.getPhone()));
            }
            if (req.getCity() != null) {
                customer.setCity(blankToNull(req.getCity()));
            }
            if (req.getProvince() != null) {
                String province = blankToNull(req.getProvince());
                customer.setProvince(province == null ? null : province.toUpperCase());
            }
            if (req.getShippingAddress() != null) {
                customer.setShippingAddress(blankToNull(req.getShippingAddress()));
            }
            if (req.getPostalCode() != null) {
                String raw = req.getPostalCode().trim();
                if (raw.isEmpty()) {
                    customer.setPostalCode(null);
                } else {
                    String normalized = normalizeCanadianPostal(raw);
                    if (normalized == null) {
                        return ResponseEntity.badRequest()
                                .body(ApiResponse.error("Enter a valid Canadian postal code"));
                    }
                    customer.setPostalCode(normalized);
                }
            }
            customer.setUpdatedAt(LocalDateTime.now());
            customerRepository.save(customer);

            Map<String, Object> data = customerProfileMap(customer);
            return ResponseEntity.ok(ApiResponse.ok(data, "Profile updated"));
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(ApiResponse.error("Unauthorized"));
    }

    // Changes password for the signed-in customer or admin (requires current password).
    @PatchMapping("/me/password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            Authentication authentication,
            @Valid @RequestBody ChangePasswordRequest req) {
        String email = authenticationEmail(authentication);
        if (email == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Unauthorized"));
        }

        Optional<Admin> adminOpt = adminRepository.findByEmail(email);
        if (adminOpt.isPresent()) {
            Admin admin = adminOpt.get();
            if (!admin.isEnabled()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Account is disabled"));
            }
            if (!passwordEncoder.matches(req.getCurrentPassword(), admin.getPasswordHash())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("Current password is incorrect"));
            }
            admin.setPasswordHash(passwordEncoder.encode(req.getNewPassword()));
            admin.setUpdatedAt(LocalDateTime.now());
            adminRepository.save(admin);
            return ResponseEntity.ok(ApiResponse.ok(null, "Password updated"));
        }

        Optional<Customer> customerOpt = customerRepository.findByEmail(email);
        if (customerOpt.isPresent()) {
            Customer customer = customerOpt.get();
            if (!customer.isEnabled()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Account is disabled"));
            }
            if (!passwordEncoder.matches(req.getCurrentPassword(), customer.getPasswordHash())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("Current password is incorrect"));
            }
            customer.setPasswordHash(passwordEncoder.encode(req.getNewPassword()));
            customer.setUpdatedAt(LocalDateTime.now());
            customerRepository.save(customer);
            return ResponseEntity.ok(ApiResponse.ok(null, "Password updated"));
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(ApiResponse.error("Unauthorized"));
    }

    /**
     * Starts an email change for the signed-in customer or admin: password gate,
     * then a confirmation link to the new inbox (1 hour, one-time).
     */
    @PostMapping("/me/email-change")
    public ResponseEntity<ApiResponse<Void>> requestEmailChange(
            Authentication authentication,
            @Valid @RequestBody RequestEmailChangeRequest req) {
        String email = authenticationEmail(authentication);
        if (email == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Unauthorized"));
        }

        String newEmail = normalizeEmail(req.getNewEmail());
        if (newEmail == null) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Email is required"));
        }

        Optional<Admin> adminOpt = adminRepository.findByEmail(email);
        if (adminOpt.isPresent()) {
            return requestAdminEmailChange(adminOpt.get(), req.getCurrentPassword(), newEmail);
        }

        Optional<Customer> customerOpt = customerRepository.findByEmail(email);
        if (customerOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Unauthorized"));
        }

        return requestCustomerEmailChange(customerOpt.get(), req.getCurrentPassword(), newEmail);
    }

    private ResponseEntity<ApiResponse<Void>> requestAdminEmailChange(
            Admin admin, String currentPassword, String newEmail) {
        if (!admin.isEnabled()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Account is disabled"));
        }
        if (!passwordEncoder.matches(currentPassword, admin.getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Current password is incorrect"));
        }
        if (newEmail.equals(admin.getEmail())) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("New email must be different from your current email"));
        }
        if (emailAlreadyRegistered(newEmail)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(ApiResponse.error("Email already registered"));
        }

        invalidatePendingEmailChangeTokens(emailChangeTokenRepository.findByAdminAndUsedFalse(admin));

        String token = UUID.randomUUID().toString();
        EmailChangeToken changeToken = new EmailChangeToken();
        changeToken.setAdmin(admin);
        changeToken.setToken(token);
        changeToken.setNewEmail(newEmail);
        changeToken.setExpiresAt(LocalDateTime.now().plusHours(1));
        emailChangeTokenRepository.save(changeToken);

        emailNotificationService.sendEmailChangeConfirmEmail(newEmail, admin.getFirstName(), token);

        return ResponseEntity.ok(ApiResponse.ok(
                null,
                "Check your new inbox for a confirmation link."));
    }

    private ResponseEntity<ApiResponse<Void>> requestCustomerEmailChange(
            Customer customer, String currentPassword, String newEmail) {
        if (!customer.isEnabled()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Account is disabled"));
        }
        if (!passwordEncoder.matches(currentPassword, customer.getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Current password is incorrect"));
        }
        if (newEmail.equals(customer.getEmail())) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("New email must be different from your current email"));
        }
        if (emailAlreadyRegistered(newEmail)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(ApiResponse.error("Email already registered"));
        }

        invalidatePendingEmailChangeTokens(emailChangeTokenRepository.findByCustomerAndUsedFalse(customer));

        String token = UUID.randomUUID().toString();
        EmailChangeToken changeToken = new EmailChangeToken();
        changeToken.setCustomer(customer);
        changeToken.setToken(token);
        changeToken.setNewEmail(newEmail);
        changeToken.setExpiresAt(LocalDateTime.now().plusHours(1));
        emailChangeTokenRepository.save(changeToken);

        emailNotificationService.sendEmailChangeConfirmEmail(newEmail, customer.getFirstName(), token);

        return ResponseEntity.ok(ApiResponse.ok(
                null,
                "Check your new inbox for a confirmation link."));
    }

    private void invalidatePendingEmailChangeTokens(List<EmailChangeToken> pending) {
        for (EmailChangeToken old : pending) {
            old.setUsed(true);
        }
        if (!pending.isEmpty()) {
            emailChangeTokenRepository.saveAll(pending);
        }
    }

    private boolean emailAlreadyRegistered(String newEmail) {
        return adminRepository.existsByEmail(newEmail) || customerRepository.existsByEmail(newEmail);
    }

    /** Confirms email change from the link sent to the new address; returns a fresh JWT. */
    @PostMapping("/confirm-email-change")
    public ResponseEntity<ApiResponse<Map<String, Object>>> confirmEmailChange(
            @Valid @RequestBody ConfirmEmailChangeRequest req) {

        Optional<EmailChangeToken> tokenOpt = emailChangeTokenRepository.findByToken(req.getToken());
        if (tokenOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Invalid or expired confirmation link"));
        }

        EmailChangeToken changeToken = tokenOpt.get();
        if (changeToken.isUsed()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Confirmation link has already been used"));
        }
        if (changeToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Confirmation link has expired"));
        }

        String newEmail = normalizeEmail(changeToken.getNewEmail());
        if (newEmail == null) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Invalid confirmation link"));
        }

        Admin admin = changeToken.getAdmin();
        if (admin != null) {
            return confirmAdminEmailChange(changeToken, admin, newEmail);
        }

        Customer customer = changeToken.getCustomer();
        if (customer == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Invalid or expired confirmation link"));
        }

        return confirmCustomerEmailChange(changeToken, customer, newEmail);
    }

    private ResponseEntity<ApiResponse<Map<String, Object>>> confirmAdminEmailChange(
            EmailChangeToken changeToken, Admin admin, String newEmail) {
        if (!admin.isEnabled()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Account is disabled"));
        }

        String oldEmail = admin.getEmail();
        if (!newEmail.equals(oldEmail) && emailAlreadyRegistered(newEmail)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(ApiResponse.error("Email already registered"));
        }

        admin.setEmail(newEmail);
        admin.setUpdatedAt(LocalDateTime.now());
        adminRepository.save(admin);

        changeToken.setUsed(true);
        emailChangeTokenRepository.save(changeToken);

        emailNotificationService.sendEmailChangeNotifyOldEmail(
                oldEmail, admin.getFirstName(), newEmail);

        String role = admin.getRole();
        String jwt = jwtTokenService.generateToken(admin.getEmail(), role);
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("token", jwt);
        data.put("expiresIn", "24h");
        data.put("role", role);
        data.put("email", admin.getEmail());
        data.put("firstName", admin.getFirstName());
        data.put("lastName", admin.getLastName());

        return ResponseEntity.ok(ApiResponse.ok(data, "Email updated"));
    }

    private ResponseEntity<ApiResponse<Map<String, Object>>> confirmCustomerEmailChange(
            EmailChangeToken changeToken, Customer customer, String newEmail) {
        if (!customer.isEnabled()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Account is disabled"));
        }

        String oldEmail = customer.getEmail();
        if (!newEmail.equals(oldEmail) && emailAlreadyRegistered(newEmail)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(ApiResponse.error("Email already registered"));
        }

        customer.setEmail(newEmail);
        customer.setUpdatedAt(LocalDateTime.now());
        customerRepository.save(customer);

        changeToken.setUsed(true);
        emailChangeTokenRepository.save(changeToken);

        emailNotificationService.sendEmailChangeNotifyOldEmail(
                oldEmail, customer.getFirstName(), newEmail);

        String jwt = jwtTokenService.generateToken(customer.getEmail(), "CUSTOMER");
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("token", jwt);
        data.put("expiresIn", "24h");
        data.put("role", "CUSTOMER");
        data.put("email", customer.getEmail());
        data.put("firstName", customer.getFirstName());
        data.put("lastName", customer.getLastName());

        return ResponseEntity.ok(ApiResponse.ok(data, "Email updated"));
    }

    /** Confirms signup email from the verification link; issues JWT so the first session can start. */
    @PostMapping("/verify-email")
    public ResponseEntity<ApiResponse<Map<String, Object>>> verifyEmail(
            @Valid @RequestBody VerifyEmailRequest req) {

        Optional<EmailVerificationToken> tokenOpt =
                emailVerificationTokenRepository.findByToken(req.getToken());
        if (tokenOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Invalid or expired verification link"));
        }

        EmailVerificationToken verificationToken = tokenOpt.get();
        Customer customer = verificationToken.getCustomer();
        if (customer == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Invalid or expired verification link"));
        }
        if (!customer.isEnabled()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Account is disabled"));
        }

        // Idempotent: link already consumed but account is verified → treat as success
        // (covers double-submit / refresh races where the first request already won).
        if (verificationToken.isUsed()) {
            if (customer.isEmailVerified()) {
                return ResponseEntity.ok(ApiResponse.ok(
                        customerAuthPayload(customer), "Email already verified"));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(
                            "This verification link is no longer valid. Request a new one from sign in."));
        }

        if (verificationToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Verification link has expired"));
        }

        boolean firstVerify = !customer.isEmailVerified();
        customer.setEmailVerified(true);
        customer.setUpdatedAt(LocalDateTime.now());
        customerRepository.save(customer);

        verificationToken.setUsed(true);
        emailVerificationTokenRepository.save(verificationToken);
        invalidateOtherUnusedVerificationTokens(customer, verificationToken.getId());

        if (firstVerify) {
            emailNotificationService.sendWelcomeEmail(customer.getEmail(), customer.getFirstName());
        }

        return ResponseEntity.ok(ApiResponse.ok(customerAuthPayload(customer), "Email verified"));
    }

    /** Resend signup verification — always 200 to avoid email enumeration. */
    @PostMapping("/resend-verification")
    public ResponseEntity<ApiResponse<Void>> resendVerification(
            @Valid @RequestBody ResendVerificationRequest req) {

        String email = normalizeEmail(req.getEmail());
        if (email != null) {
            Optional<Customer> customerOpt = customerRepository.findByEmail(email);
            if (customerOpt.isPresent()) {
                Customer customer = customerOpt.get();
                if (customer.isEnabled() && !customer.isEmailVerified()) {
                    issueSignupVerification(customer, true);
                }
            }
        }

        return ResponseEntity.ok(ApiResponse.ok(
                null,
                "If an unverified account exists with this email, a new link has been sent."));
    }

    /**
     * Issue a new signup verification link.
     * Prior unused links stay valid until expiry or until one succeeds (avoids
     * "already used" when the user opens an older inbox message after a resend).
     */
    private void issueSignupVerification(Customer customer, boolean resent) {
        String token = UUID.randomUUID().toString();
        EmailVerificationToken verificationToken = new EmailVerificationToken();
        verificationToken.setCustomer(customer);
        verificationToken.setToken(token);
        verificationToken.setExpiresAt(LocalDateTime.now().plusHours(1));
        emailVerificationTokenRepository.save(verificationToken);

        emailNotificationService.sendSignupVerificationEmail(
                customer.getEmail(), customer.getFirstName(), token, resent);
    }

    private void invalidateOtherUnusedVerificationTokens(Customer customer, Long keepId) {
        List<EmailVerificationToken> pending =
                emailVerificationTokenRepository.findByCustomerAndUsedFalse(customer);
        List<EmailVerificationToken> toInvalidate = pending.stream()
                .filter(t -> keepId == null || !keepId.equals(t.getId()))
                .peek(t -> t.setUsed(true))
                .toList();
        if (!toInvalidate.isEmpty()) {
            emailVerificationTokenRepository.saveAll(toInvalidate);
        }
    }

    private Map<String, Object> customerAuthPayload(Customer customer) {
        String jwt = jwtTokenService.generateToken(customer.getEmail(), "CUSTOMER");
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("token", jwt);
        data.put("expiresIn", "24h");
        data.put("role", "CUSTOMER");
        data.put("email", customer.getEmail());
        data.put("firstName", customer.getFirstName());
        data.put("lastName", customer.getLastName());
        return data;
    }

    private static String authenticationEmail(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) return null;
        return normalizeEmail(authentication.getName());
    }

    private static String normalizeEmail(String email) {
        if (email == null) return null;
        String trimmed = email.trim().toLowerCase();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private static Map<String, Object> customerProfileMap(Customer customer) {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("role", "CUSTOMER");
        data.put("email", customer.getEmail());
        data.put("firstName", customer.getFirstName());
        data.put("lastName", customer.getLastName());
        data.put("phone", customer.getPhone());
        data.put("city", customer.getCity());
        data.put("province", customer.getProvince());
        data.put("shippingAddress", customer.getShippingAddress());
        data.put("postalCode", customer.getPostalCode());
        return data;
    }

    private static String blankToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    /** Normalize to {@code A1A 1A1}, or null if invalid. */
    private static String normalizeCanadianPostal(String value) {
        if (value == null) return null;
        String compact = value.replaceAll("\\s+", "").toUpperCase();
        if (!compact.matches("^[A-Z]\\d[A-Z]\\d[A-Z]\\d$")) return null;
        return compact.substring(0, 3) + " " + compact.substring(3);
    }
}