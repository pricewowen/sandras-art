package com.sandrasart.authservice.controller;

import com.sandrasart.authservice.dto.ApiResponse;
import com.sandrasart.authservice.dto.LoginRequest;
import com.sandrasart.security.JwtTokenService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

// REST controller for admin authentication — issues JWT tokens with role claims
@RestController
@RequestMapping("/auth")
public class AuthController {

    private final JwtTokenService jwtTokenService;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email}")
    private String adminEmail;

    @Value("${app.admin.password-hash}")
    private String adminPasswordHash;

    @Value("${app.superadmin.email:dev@sandrasart.ca}")
    private String superAdminEmail;

    @Value("${app.superadmin.password-hash:${app.admin.password-hash}}")
    private String superAdminPasswordHash;

    // Injects JWT token service and password encoder
    public AuthController(JwtTokenService jwtTokenService, PasswordEncoder passwordEncoder) {
        this.jwtTokenService = jwtTokenService;
        this.passwordEncoder = passwordEncoder;
    }

    // Validates admin or super admin credentials and returns a signed JWT with role claim
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<Map<String, Object>>> login(
            @Valid @RequestBody LoginRequest req) {

        String role = null;

        if (req.getEmail().equals(adminEmail) &&
                passwordEncoder.matches(req.getPassword(), adminPasswordHash)) {
            role = "ADMIN";
        } else if (req.getEmail().equals(superAdminEmail) &&
                passwordEncoder.matches(req.getPassword(), superAdminPasswordHash)) {
            role = "SUPER_ADMIN";
        }

        if (role == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Invalid email or password"));
        }

        String token = jwtTokenService.generateToken(req.getEmail(), role);
        return ResponseEntity.ok(ApiResponse.ok(
                Map.of("token", token, "expiresIn", "24h", "role", role),
                "Login successful"
        ));
    }
}
