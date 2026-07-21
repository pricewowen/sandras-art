package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.Size;

/**
 * PATCH /auth/me — profile fields only (never email).
 * Customer and admin both use firstName/lastName; admin may also update phone.
 */
public class UpdateProfileRequest {

    @Size(max = 100)
    private String firstName;

    @Size(max = 100)
    private String lastName;

    @Size(max = 20)
    private String phone;

    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getPhone() { return phone; }

    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setPhone(String phone) { this.phone = phone; }
}
