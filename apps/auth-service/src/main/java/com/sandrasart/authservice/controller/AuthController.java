package com.sandrasart.authservice.controller;

import com.sandrasart.common.ApiResponse;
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
import com.sandrasart.authservice.client.EmailOwnershipClient;
import com.sandrasart.authservice.notification.EmailNotificationService;
import com.sandrasart.authservice.repository.AdminRepository;
import com.sandrasart.authservice.repository.CustomerRepository;
import com.sandrasart.authservice.repository.EmailChangeTokenRepository;
import com.sandrasart.authservice.repository.EmailVerificationTokenRepository;
import com.sandrasart.authservice.repository.PasswordResetTokenRepository;
import com.sandrasart.security.JwtTokenService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

// REST controller for authentication, login, register, JWT, email verify, password reset, profile.
// Public routes are PermitAll in SecurityConfig. /auth/me and password change need a Bearer JWT.
// Login checks admin first, then customer. Customers need emailVerified true before a JWT is issued.
@RestController
@RequestMapping("/auth")
public class AuthController {

    private static final Logger log = LoggerFactory.getLogger(AuthController.class);

    // Signs JWTs after successful login or email verify.
    private final JwtTokenService jwtTokenService;
    // BCrypt encoder for register, login match, and password changes.
    private final PasswordEncoder passwordEncoder;
    // Staff accounts checked first at login.
    private final AdminRepository adminRepository;
    // Customer accounts for register, login, and profile.
    private final CustomerRepository customerRepository;
    // Stores one-time forgot-password tokens.
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    // Stores pending email change tokens for admin and customer.
    private final EmailChangeTokenRepository emailChangeTokenRepository;
    // Stores signup verification links for new customers.
    private final EmailVerificationTokenRepository emailVerificationTokenRepository;
    // Sends verification, reset, welcome, and email-change mail via Gmail SMTP.
    private final EmailNotificationService emailNotificationService;
    // Fan-out order/commission email ownership before finalizing customer email change.
    private final EmailOwnershipClient emailOwnershipClient;

    // Wires auth dependencies from Spring.
    public AuthController(JwtTokenService jwtTokenService,
                          PasswordEncoder passwordEncoder,
                          AdminRepository adminRepository,
                          CustomerRepository customerRepository,
                          PasswordResetTokenRepository passwordResetTokenRepository,
                          EmailChangeTokenRepository emailChangeTokenRepository,
                          EmailVerificationTokenRepository emailVerificationTokenRepository,
                          EmailNotificationService emailNotificationService,
                          EmailOwnershipClient emailOwnershipClient) {
        this.jwtTokenService = jwtTokenService;
        this.passwordEncoder = passwordEncoder;
        this.adminRepository = adminRepository;
        this.customerRepository = customerRepository;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.emailChangeTokenRepository = emailChangeTokenRepository;
        this.emailVerificationTokenRepository = emailVerificationTokenRepository;
        this.emailNotificationService = emailNotificationService;
        this.emailOwnershipClient = emailOwnershipClient;
    }

    // Registers a new customer account only (not admin). Returns 409 if email is taken.
    @PostMapping(path = "/register", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApiResponse<Map<String, Object>>> register(
            @Valid @RequestBody RegisterRequest req) {

        // Lowercase and trim email before uniqueness check
        String email = normalizeEmail(req.getEmail());
        if (email == null) {
            return ResponseEntity.badRequest()
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(ApiResponse.error("Enter your email."));
        }

        // Public signup never creates admin accounts
        // Block emails already used by staff or another customer
        if (adminRepository.existsByEmail(email) || customerRepository.existsByEmail(email)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(ApiResponse.error("An account already uses this email."));
        }

        // Build new customer row with BCrypt password hash
        Customer customer = new Customer();
        customer.setFirstName(req.getFirstName().trim());
        customer.setLastName(req.getLastName().trim());
        customer.setEmail(email);
        customer.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        customer.setEnabled(true);
        // Must verify email before first login
        customer.setEmailVerified(false);
        customerRepository.save(customer);

        // Email verification link, not a JWT yet
        issueSignupVerification(customer, false);

        // Not XSS: JSON only (produces + Content-Type). Jackson escapes for JSON, not HTML.
        // XSS needs raw HTML/JS in a browser page. Clients parse JSON; React escapes text.
        // firstName also cannot hold tags — PersonNames.NAME_PATTERN.
        return ResponseEntity.status(HttpStatus.CREATED)
                .contentType(MediaType.APPLICATION_JSON)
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
                    .body(ApiResponse.error("Your email or password is incorrect. Try again."));
        }

        // Check admin table first, same email cannot exist in both tables
        Optional<Admin> adminOpt = adminRepository.findByEmail(email);
        if (adminOpt.isPresent()) {
            Admin admin = adminOpt.get();
            // Disabled staff cannot sign in
            if (!admin.isEnabled()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("This account is disabled. Contact us for help."));
            }
            // BCrypt compare plain password to stored hash
            if (!passwordEncoder.matches(req.getPassword(), admin.getPasswordHash())) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Your email or password is incorrect. Try again."));
            }
            // JWT carries email subject and ADMIN or SUPER_ADMIN role claim
            String token = jwtTokenService.generateToken(admin.getEmail(), admin.getRole());
            return ResponseEntity.ok(ApiResponse.ok(
                    Map.of("token", token, "expiresIn", "24h", "role", admin.getRole()),
                    "Login successful"
            ));
        }

        // Check customer table when no admin matched
        Optional<Customer> customerOpt = customerRepository.findByEmail(email);
        if (customerOpt.isPresent()) {
            Customer customer = customerOpt.get();
            // Disabled customers cannot sign in
            if (!customer.isEnabled()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("This account is disabled. Contact us for help."));
            }
            if (!passwordEncoder.matches(req.getPassword(), customer.getPasswordHash())) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Your email or password is incorrect. Try again."));
            }
            // Customers must confirm signup email before JWT is issued
            if (!customer.isEmailVerified()) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(
                                "Please verify your email before signing in. Check your inbox for the link."));
            }
            // JWT role claim is always CUSTOMER for shoppers
            String token = jwtTokenService.generateToken(customer.getEmail(), "CUSTOMER");
            return ResponseEntity.ok(ApiResponse.ok(
                    Map.of("token", token, "expiresIn", "24h", "role", "CUSTOMER"),
                    "Login successful"
            ));
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(ApiResponse.error("Your email or password is incorrect. Try again."));
    }

    // Creates password reset token and sends email
    // Always returns 200 so callers cannot tell if the email exists
    @PostMapping("/forgot-password")
    public ResponseEntity<ApiResponse<Void>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest req) {

        String email = normalizeEmail(req.getEmail());
        if (email == null) {
            return ResponseEntity.ok(ApiResponse.ok(null, "If an account exists with this email, a reset link has been sent."));
        }

        // Only customers use forgot-password, admins use super-admin reset
        Optional<Customer> customerOpt = customerRepository.findByEmail(email);
        if (customerOpt.isPresent()) {
            Customer customer = customerOpt.get();

            // Random UUID token, one hour expiry, single use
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

        // Look up token from emailed reset link
        Optional<PasswordResetToken> tokenOpt = passwordResetTokenRepository.findByToken(req.getToken());

        if (tokenOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("This password reset link is invalid or expired. Request a new one."));
        }

        PasswordResetToken resetToken = tokenOpt.get();

        if (resetToken.isUsed()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("This reset link has already been used. Request a new password reset link."));
        }

        if (resetToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("This password reset link has expired. Request a new one."));
        }

        // BCrypt hash new password and mark token used so link cannot replay.
        // No new JWT here. Client signs in again with the new password.
        Customer customer = resetToken.getCustomer();
        if (passwordEncoder.matches(req.getNewPassword(), customer.getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Choose a new password that is different from your current one."));
        }
        customer.setPasswordHash(passwordEncoder.encode(req.getNewPassword()));
        customerRepository.save(customer);

        resetToken.setUsed(true);
        passwordResetTokenRepository.save(resetToken);

        return ResponseEntity.ok(ApiResponse.ok(null, "Your password has been reset."));
    }

    // Returns signed-in profile from JWT email claim
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<Map<String, Object>>> me(Authentication authentication) {
        // Email comes from JwtAuthFilter after token validation
        String email = authenticationEmail(authentication);
        if (email == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("You do not have permission to do that. Sign in and try again."));
        }

        Optional<Admin> adminOpt = adminRepository.findByEmail(email);
        if (adminOpt.isPresent()) {
            Admin admin = adminOpt.get();
            if (!admin.isEnabled()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Your account is disabled. Contact the studio for help."));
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
                        .body(ApiResponse.error("Your account is disabled. Contact the studio for help."));
            }
            return ResponseEntity.ok(ApiResponse.ok(customerProfileMap(customer)));
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(ApiResponse.error("You do not have permission to do that. Sign in and try again."));
    }

    // PATCH profile name, phone, address for JWT holder
    // Email changes go through /me/email-change and confirm-email-change
    @PatchMapping("/me")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateMe(
            Authentication authentication,
            @Valid @RequestBody UpdateProfileRequest req) {
        String email = authenticationEmail(authentication);
        if (email == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("You do not have permission to do that. Sign in and try again."));
        }

        Optional<Admin> adminOpt = adminRepository.findByEmail(email);
        if (adminOpt.isPresent()) {
            Admin admin = adminOpt.get();
            if (!admin.isEnabled()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Your account is disabled. Contact the studio for help."));
            }

            if (req.getFirstName() != null) {
                String firstName = req.getFirstName().trim();
                if (firstName.isEmpty()) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error("Enter your first name."));
                }
                admin.setFirstName(firstName);
            }
            if (req.getLastName() != null) {
                String lastName = req.getLastName().trim();
                if (lastName.isEmpty()) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error("Enter your last name."));
                }
                admin.setLastName(lastName);
            }
            if (req.getPhone() != null) {
                String phone = req.getPhone().trim();
                if (phone.isEmpty()) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error("Enter your phone number."));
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
            return ResponseEntity.ok(ApiResponse.ok(data, "Your profile has been updated."));
        }

        Optional<Customer> customerOpt = customerRepository.findByEmail(email);
        if (customerOpt.isPresent()) {
            Customer customer = customerOpt.get();
            if (!customer.isEnabled()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Your account is disabled. Contact the studio for help."));
            }

            if (req.getFirstName() != null) {
                String firstName = req.getFirstName().trim();
                if (firstName.isEmpty()) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error("Enter your first name."));
                }
                customer.setFirstName(firstName);
            }
            if (req.getLastName() != null) {
                String lastName = req.getLastName().trim();
                if (lastName.isEmpty()) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error("Enter your last name."));
                }
                customer.setLastName(lastName);
            }
            if (req.getPhone() != null) {
                customer.setPhone(blankToNull(req.getPhone()));
            }
            if (req.getAddressLine1() != null) {
                customer.setAddressLine1(blankToNull(req.getAddressLine1()));
            }
            if (req.getAddressLine2() != null) {
                customer.setAddressLine2(blankToNull(req.getAddressLine2()));
            }
            customer.setUpdatedAt(LocalDateTime.now());
            customerRepository.save(customer);

            Map<String, Object> data = customerProfileMap(customer);
            return ResponseEntity.ok(ApiResponse.ok(data, "Your profile has been updated."));
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(ApiResponse.error("You do not have permission to do that. Sign in and try again."));
    }

    // Changes password for signed-in user, requires current password and BCrypt re-hash
    @PatchMapping("/me/password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            Authentication authentication,
            @Valid @RequestBody ChangePasswordRequest req) {
        String email = authenticationEmail(authentication);
        if (email == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("You do not have permission to do that. Sign in and try again."));
        }

        Optional<Admin> adminOpt = adminRepository.findByEmail(email);
        if (adminOpt.isPresent()) {
            Admin admin = adminOpt.get();
            if (!admin.isEnabled()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Your account is disabled. Contact the studio for help."));
            }
            if (!passwordEncoder.matches(req.getCurrentPassword(), admin.getPasswordHash())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("Your current password is incorrect. Try again."));
            }
            if (passwordEncoder.matches(req.getNewPassword(), admin.getPasswordHash())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error(
                                "Choose a new password that is different from your current one."));
            }
            // New hash stored. Existing JWTs stay valid until expiry.
            admin.setPasswordHash(passwordEncoder.encode(req.getNewPassword()));
            admin.setUpdatedAt(LocalDateTime.now());
            adminRepository.save(admin);
            return ResponseEntity.ok(ApiResponse.ok(null, "Your password has been updated."));
        }

        Optional<Customer> customerOpt = customerRepository.findByEmail(email);
        if (customerOpt.isPresent()) {
            Customer customer = customerOpt.get();
            if (!customer.isEnabled()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Your account is disabled. Contact the studio for help."));
            }
            if (!passwordEncoder.matches(req.getCurrentPassword(), customer.getPasswordHash())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error("Your current password is incorrect. Try again."));
            }
            if (passwordEncoder.matches(req.getNewPassword(), customer.getPasswordHash())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error(
                                "Choose a new password that is different from your current one."));
            }
            // New hash stored. Existing JWTs stay valid until expiry.
            customer.setPasswordHash(passwordEncoder.encode(req.getNewPassword()));
            customer.setUpdatedAt(LocalDateTime.now());
            customerRepository.save(customer);
            return ResponseEntity.ok(ApiResponse.ok(null, "Your password has been updated."));
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(ApiResponse.error("You do not have permission to do that. Sign in and try again."));
    }

    // Soft-disables the signed-in customer or ADMIN account (enabled=false).
    // SUPER_ADMIN cannot self-disable. Row stays for audit; login and live checks fail after.
    @DeleteMapping("/me")
    public ResponseEntity<ApiResponse<Void>> disableMe(Authentication authentication) {
        String email = authenticationEmail(authentication);
        if (email == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("You do not have permission to do that. Sign in and try again."));
        }

        Optional<Admin> adminOpt = adminRepository.findByEmail(email);
        if (adminOpt.isPresent()) {
            Admin admin = adminOpt.get();
            if (!admin.isEnabled()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Your account is disabled. Contact the studio for help."));
            }
            // Studio owner accounts stay managed outside self-service settings.
            if (admin.getRole() != null && "SUPER_ADMIN".equalsIgnoreCase(admin.getRole().trim())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error("Studio owner accounts cannot be disabled from settings."));
            }
            admin.setEnabled(false);
            admin.setUpdatedAt(LocalDateTime.now());
            adminRepository.save(admin);
            return ResponseEntity.ok(ApiResponse.ok(null, "Your account has been disabled."));
        }

        Optional<Customer> customerOpt = customerRepository.findByEmail(email);
        if (customerOpt.isPresent()) {
            Customer customer = customerOpt.get();
            if (!customer.isEnabled()) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Your account is disabled. Contact the studio for help."));
            }
            customer.setEnabled(false);
            customer.setUpdatedAt(LocalDateTime.now());
            customerRepository.save(customer);
            return ResponseEntity.ok(ApiResponse.ok(null, "Your account has been disabled."));
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(ApiResponse.error("You do not have permission to do that. Sign in and try again."));
    }

    // Starts email change for signed-in admin or customer
    // Requires current password, sends confirm link to new inbox, one hour, one-time
    @PostMapping("/me/email-change")
    public ResponseEntity<ApiResponse<Void>> requestEmailChange(
            Authentication authentication,
            @Valid @RequestBody RequestEmailChangeRequest req) {
        String email = authenticationEmail(authentication);
        if (email == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("You do not have permission to do that. Sign in and try again."));
        }

        String newEmail = normalizeEmail(req.getNewEmail());
        if (newEmail == null) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Enter your email."));
        }

        Optional<Admin> adminOpt = adminRepository.findByEmail(email);
        if (adminOpt.isPresent()) {
            return requestAdminEmailChange(adminOpt.get(), req.getCurrentPassword(), newEmail);
        }

        Optional<Customer> customerOpt = customerRepository.findByEmail(email);
        if (customerOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("You do not have permission to do that. Sign in and try again."));
        }

        return requestCustomerEmailChange(customerOpt.get(), req.getCurrentPassword(), newEmail);
    }

    // Admin email change flow after password gate
    private ResponseEntity<ApiResponse<Void>> requestAdminEmailChange(
            Admin admin, String currentPassword, String newEmail) {
        if (!admin.isEnabled()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Your account is disabled. Contact the studio for help."));
        }
        if (!passwordEncoder.matches(currentPassword, admin.getPasswordHash())) {
            // 400 not 401: wrong password while signed in must not clear the BFF session cookie.
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Your current password is incorrect. Try again."));
        }
        if (newEmail.equals(admin.getEmail())) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Enter an email different from your current email."));
        }
        if (emailAlreadyRegistered(newEmail)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(ApiResponse.error("An account already uses this email."));
        }

        // Cancel older unused change tokens for this admin
        invalidatePendingEmailChangeTokens(emailChangeTokenRepository.findByAdminAndUsedFalse(admin));

        // Save new token and mail confirm link to proposed address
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

    // Customer email change flow after password gate
    private ResponseEntity<ApiResponse<Void>> requestCustomerEmailChange(
            Customer customer, String currentPassword, String newEmail) {
        if (!customer.isEnabled()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Your account is disabled. Contact the studio for help."));
        }
        if (!passwordEncoder.matches(currentPassword, customer.getPasswordHash())) {
            // 400 not 401: wrong password while signed in must not clear the BFF session cookie.
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("Your current password is incorrect. Try again."));
        }
        if (newEmail.equals(customer.getEmail())) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Enter an email different from your current email."));
        }
        if (emailAlreadyRegistered(newEmail)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(ApiResponse.error("An account already uses this email."));
        }

        // Cancel older unused change tokens for this customer
        invalidatePendingEmailChangeTokens(emailChangeTokenRepository.findByCustomerAndUsedFalse(customer));

        // Save new token and mail confirm link to proposed address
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

    // Marks pending email change tokens as used so only the latest link works
    private void invalidatePendingEmailChangeTokens(List<EmailChangeToken> pending) {
        for (EmailChangeToken old : pending) {
            old.setUsed(true);
        }
        if (!pending.isEmpty()) {
            emailChangeTokenRepository.saveAll(pending);
        }
    }

    // True when new email is taken by any admin or customer
    private boolean emailAlreadyRegistered(String newEmail) {
        return adminRepository.existsByEmail(newEmail) || customerRepository.existsByEmail(newEmail);
    }

    // Confirms email change from link sent to new address
    // Returns fresh JWT with updated email subject
    @PostMapping("/confirm-email-change")
    public ResponseEntity<ApiResponse<Map<String, Object>>> confirmEmailChange(
            @Valid @RequestBody ConfirmEmailChangeRequest req) {

        Optional<EmailChangeToken> tokenOpt = emailChangeTokenRepository.findByToken(req.getToken());
        if (tokenOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("This confirmation link is invalid or expired. Request a new one."));
        }

        EmailChangeToken changeToken = tokenOpt.get();
        if (changeToken.isUsed()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("This confirmation link has already been used."));
        }
        if (changeToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("This confirmation link has expired. Request a new one."));
        }

        String newEmail = normalizeEmail(changeToken.getNewEmail());
        if (newEmail == null) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("This confirmation link is invalid. Request a new one."));
        }

        // Token belongs to either admin or customer, never both
        Admin admin = changeToken.getAdmin();
        if (admin != null) {
            return confirmAdminEmailChange(changeToken, admin, newEmail);
        }

        Customer customer = changeToken.getCustomer();
        if (customer == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("This confirmation link is invalid or expired. Request a new one."));
        }

        return confirmCustomerEmailChange(changeToken, customer, newEmail);
    }

    // Applies admin email change and issues new JWT
    private ResponseEntity<ApiResponse<Map<String, Object>>> confirmAdminEmailChange(
            EmailChangeToken changeToken, Admin admin, String newEmail) {
        if (!admin.isEnabled()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Your account is disabled. Contact the studio for help."));
        }

        String oldEmail = admin.getEmail();
        if (!newEmail.equals(oldEmail) && emailAlreadyRegistered(newEmail)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(ApiResponse.error("An account already uses this email."));
        }

        admin.setEmail(newEmail);
        admin.setUpdatedAt(LocalDateTime.now());
        adminRepository.save(admin);

        changeToken.setUsed(true);
        emailChangeTokenRepository.save(changeToken);

        // Security notice to old inbox after successful change
        emailNotificationService.sendEmailChangeNotifyOldEmail(
                oldEmail, admin.getFirstName(), newEmail);

        // Fresh JWT so client can keep session with new email
        String role = admin.getRole();
        String jwt = jwtTokenService.generateToken(admin.getEmail(), role);
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("token", jwt);
        data.put("expiresIn", "24h");
        data.put("role", role);
        data.put("email", admin.getEmail());
        data.put("firstName", admin.getFirstName());
        data.put("lastName", admin.getLastName());

        return ResponseEntity.ok(ApiResponse.ok(data, "Your email has been updated."));
    }

    // Applies customer email change after fail-closed ownership fan-out to order + commission,
    // then burns the token and issues a new JWT with the updated email subject.
    private ResponseEntity<ApiResponse<Map<String, Object>>> confirmCustomerEmailChange(
            EmailChangeToken changeToken, Customer customer, String newEmail) {
        if (!customer.isEnabled()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Your account is disabled. Contact the studio for help."));
        }

        String oldEmail = customer.getEmail();
        if (!newEmail.equals(oldEmail) && emailAlreadyRegistered(newEmail)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(ApiResponse.error("An account already uses this email."));
        }

        // Reassign order/commission history before auth email commits so /my stays linked.
        // If either peer hop fails, abort and leave the customer on oldEmail.
        if (!newEmail.equalsIgnoreCase(oldEmail)) {
            try {
                emailOwnershipClient.reassignOwnershipEmail(oldEmail, newEmail);
            } catch (RuntimeException ex) {
                log.error("Email ownership fan-out failed for {} -> {}", oldEmail, newEmail, ex);
                return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                        .body(ApiResponse.error("Could not update account email. Try again."));
            }
        }

        customer.setEmail(newEmail);
        customer.setUpdatedAt(LocalDateTime.now());
        try {
            customerRepository.save(customer);
        } catch (RuntimeException ex) {
            // Commerce rows already point at newEmail. Reverse so history is not orphaned.
            try {
                emailOwnershipClient.reassignOwnershipEmail(newEmail, oldEmail);
            } catch (RuntimeException reverseEx) {
                log.error(
                        "Failed to reverse commerce email ownership after auth save failure {} -> {}",
                        newEmail,
                        oldEmail,
                        reverseEx);
            }
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(ApiResponse.error("Could not update account email. Try again."));
        }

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

        return ResponseEntity.ok(ApiResponse.ok(data, "Your email has been updated."));
    }

    // Confirms signup email from verification link
    // Issues JWT so first session can start without separate login
    @PostMapping("/verify-email")
    public ResponseEntity<ApiResponse<Map<String, Object>>> verifyEmail(
            @Valid @RequestBody VerifyEmailRequest req) {

        Optional<EmailVerificationToken> tokenOpt =
                emailVerificationTokenRepository.findByToken(req.getToken());
        if (tokenOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("This verification link is invalid or expired. Request a new one."));
        }

        EmailVerificationToken verificationToken = tokenOpt.get();
        Customer customer = verificationToken.getCustomer();
        if (customer == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("This verification link is invalid or expired. Request a new one."));
        }
        if (!customer.isEnabled()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Your account is disabled. Contact the studio for help."));
        }

        // Idempotent when link already used but account is verified
        // Covers double submit or refresh after first request succeeded
        if (verificationToken.isUsed()) {
            if (customer.isEmailVerified()) {
                return ResponseEntity.ok(ApiResponse.ok(
                        customerAuthPayload(customer), "Your email is already verified."));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(
                            "This verification link is no longer valid. Request a new one from sign in."));
        }

        if (verificationToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error("This verification link has expired. Request a new one."));
        }

        // Flip verified flag and burn this token
        boolean firstVerify = !customer.isEmailVerified();
        customer.setEmailVerified(true);
        customer.setUpdatedAt(LocalDateTime.now());
        customerRepository.save(customer);

        verificationToken.setUsed(true);
        emailVerificationTokenRepository.save(verificationToken);
        // Retire other unused links for this customer
        invalidateOtherUnusedVerificationTokens(customer, verificationToken.getId());

        // Welcome mail only on first successful verify
        if (firstVerify) {
            emailNotificationService.sendWelcomeEmail(customer.getEmail(), customer.getFirstName());
        }

        // Response includes JWT for immediate sign-in
        return ResponseEntity.ok(ApiResponse.ok(customerAuthPayload(customer), "Your email has been verified."));
    }

    // Resend signup verification link
    // Always 200 so callers cannot tell if the email exists or is unverified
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

    // Creates signup verification token and sends email
    // Older unused links stay valid until expiry or one succeeds
    // Avoids already used when user opens older inbox message after resend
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

    // Marks other unused verification tokens used after one link succeeds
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

    // JWT plus basic profile fields returned after verify-email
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

    // Reads email subject from Spring Security context set by JWT filter
    private static String authenticationEmail(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) return null;
        return normalizeEmail(authentication.getName());
    }

    // Shared email normalization for login, register, and lookups
    private static String normalizeEmail(String email) {
        if (email == null) return null;
        String trimmed = email.trim().toLowerCase();
        return trimmed.isEmpty() ? null : trimmed;
    }

    // Safe customer fields for GET /auth/me response
    private static Map<String, Object> customerProfileMap(Customer customer) {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("role", "CUSTOMER");
        data.put("email", customer.getEmail());
        data.put("firstName", customer.getFirstName());
        data.put("lastName", customer.getLastName());
        data.put("phone", customer.getPhone());
        data.put("addressLine1", customer.getAddressLine1());
        data.put("addressLine2", customer.getAddressLine2());
        return data;
    }

    // Treats empty optional profile strings as null in the database
    private static String blankToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}