package com.sandrasart.authservice.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * PATCH /auth/me — profile fields only (never email).
 * Customers may optionally set phone and shipping fields; admins use phone only.
 */
public class UpdateProfileRequest {

    public static final String PROVINCE_PATTERN =
            "^(|AB|BC|MB|NB|NL|NS|NT|NU|ON|PE|QC|SK|YT)$";

    @Size(max = 100)
    @Pattern(regexp = RegisterRequest.NAME_PATTERN, message = "First name can only include letters, spaces, hyphens, and apostrophes")
    private String firstName;

    @Size(max = 100)
    @Pattern(regexp = RegisterRequest.NAME_PATTERN, message = "Last name can only include letters, spaces, hyphens, and apostrophes")
    private String lastName;

    @Size(max = 20)
    private String phone;

    @Size(max = 100)
    private String city;

    @Size(max = 2)
    @Pattern(regexp = PROVINCE_PATTERN, message = "Province must be a valid Canadian code")
    private String province;

    @Size(max = 500)
    private String shippingAddress;

    @Size(max = 7)
    private String postalCode;

    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getPhone() { return phone; }
    public String getCity() { return city; }
    public String getProvince() { return province; }
    public String getShippingAddress() { return shippingAddress; }
    public String getPostalCode() { return postalCode; }

    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setCity(String city) { this.city = city; }
    public void setProvince(String province) { this.province = province; }
    public void setShippingAddress(String shippingAddress) { this.shippingAddress = shippingAddress; }
    public void setPostalCode(String postalCode) { this.postalCode = postalCode; }
}
