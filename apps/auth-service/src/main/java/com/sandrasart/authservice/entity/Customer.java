package com.sandrasart.authservice.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;

// JPA entity representing a registered customer in auth_db
@Entity
@Table(name = "customer")
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Customer's first name
    @Column(name = "first_name", nullable = false, length = 100)
    private String firstName;

    // Customer's last name
    @Column(name = "last_name", nullable = false, length = 100)
    private String lastName;

    // Unique email address used for login
    @Column(nullable = false, unique = true, length = 254)
    private String email;

    // BCrypt hashed password — never serialized to JSON
    @JsonIgnore
    @Column(name = "password_hash", nullable = false, length = 255)
    private String passwordHash;

    /** Optional contact phone — used to prefill commissions. */
    @Column(length = 20)
    private String phone;

    /** Optional city — shipping / commission prefill. */
    @Column(length = 100)
    private String city;

    /** Optional ISO 3166-2:CA province code (e.g. AB). */
    @Column(length = 2)
    private String province;

    /** Optional street address for shipping. */
    @Column(name = "shipping_address", length = 500)
    private String shippingAddress;

    /** Optional Canadian postal code (e.g. T2P 1J9). */
    @Column(name = "postal_code", length = 7)
    private String postalCode;

    // Whether the account is active
    @Column(nullable = false)
    private boolean enabled = true;

    /** False until the signup verification link is confirmed. */
    @Column(name = "email_verified", nullable = false)
    private boolean emailVerified = false;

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
    public String getCity() { return city; }
    public String getProvince() { return province; }
    public String getShippingAddress() { return shippingAddress; }
    public String getPostalCode() { return postalCode; }
    public boolean isEnabled() { return enabled; }
    public boolean isEmailVerified() { return emailVerified; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }

    public void setId(Long id) { this.id = id; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setEmail(String email) { this.email = email; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setCity(String city) { this.city = city; }
    public void setProvince(String province) { this.province = province; }
    public void setShippingAddress(String shippingAddress) { this.shippingAddress = shippingAddress; }
    public void setPostalCode(String postalCode) { this.postalCode = postalCode; }
    public void setEnabled(boolean enabled) { this.enabled = enabled; }
    public void setEmailVerified(boolean emailVerified) { this.emailVerified = emailVerified; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
