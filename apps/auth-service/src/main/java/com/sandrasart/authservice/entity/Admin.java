package com.sandrasart.authservice.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

// JPA entity representing an admin or super admin user in auth_db
@Entity
@Table(name = "admin")
public class Admin {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Given name (same profile model as customer)
    @Column(name = "first_name", nullable = false, length = 100)
    private String firstName;

    // Family name (same profile model as customer)
    @Column(name = "last_name", nullable = false, length = 100)
    private String lastName;

    // Unique email address used for login
    @Column(name = "admin_email", nullable = false, unique = true, length = 254)
    private String email;

    // BCrypt hashed password
    @Column(name = "admin_password_hash", nullable = false, length = 255)
    @com.fasterxml.jackson.annotation.JsonIgnore
    private String passwordHash;

    // Contact phone number
    @Column(name = "admin_phone", nullable = false, length = 20)
    private String phone;

    // Role: ADMIN or SUPER_ADMIN
    @Column(nullable = false, length = 20)
    private String role = "ADMIN";

    // Whether the account is active; false means disabled
    @Column(nullable = false)
    private boolean enabled = true;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    public Long getId() { return id; }
    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getEmail() { return email; }
    public String getPasswordHash() { return passwordHash; }
    public String getPhone() { return phone; }
    public String getRole() { return role; }
    public boolean isEnabled() { return enabled; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }

    public void setId(Long id) { this.id = id; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setEmail(String email) { this.email = email; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setRole(String role) { this.role = role; }
    public void setEnabled(boolean enabled) { this.enabled = enabled; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
