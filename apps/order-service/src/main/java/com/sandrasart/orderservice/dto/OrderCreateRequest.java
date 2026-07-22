package com.sandrasart.orderservice.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

// Public checkout payload — sizes match shop_orders columns.
public class OrderCreateRequest {

    public static final String NAME_PATTERN = "^[\\p{L}]+(?:[ '\\-][\\p{L}]+)*$";
    public static final String POSTAL_PATTERN = "^[A-Za-z]\\d[A-Za-z][ ]?\\d[A-Za-z]\\d$";

    @NotBlank
    @Size(max = 100)
    @Pattern(regexp = NAME_PATTERN, message = "First name can only include letters, spaces, hyphens, and apostrophes")
    private String firstName;

    @NotBlank
    @Size(max = 100)
    @Pattern(regexp = NAME_PATTERN, message = "Last name can only include letters, spaces, hyphens, and apostrophes")
    private String lastName;

    @NotBlank
    @Email
    @Size(max = 254)
    private String email;

    @Size(max = 20)
    private String phone;

    @Size(max = 100)
    private String city;

    @Size(max = 7)
    @Pattern(regexp = "^$|" + POSTAL_PATTERN, message = "Enter a Canadian postal code (e.g. T2P 1J9)")
    private String postalCode;

    @Size(max = 500)
    private String shippingAddress;

    @NotNull
    private Long artworkId;

    @NotBlank
    @Size(max = 150)
    private String artworkTitle;

    @NotNull
    @DecimalMin("0.01")
    @Digits(integer = 8, fraction = 2)
    private BigDecimal totalAmount;

    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getCity() { return city; }
    public String getPostalCode() { return postalCode; }
    public String getShippingAddress() { return shippingAddress; }
    public Long getArtworkId() { return artworkId; }
    public String getArtworkTitle() { return artworkTitle; }
    public BigDecimal getTotalAmount() { return totalAmount; }

    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setEmail(String email) { this.email = email; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setCity(String city) { this.city = city; }
    public void setPostalCode(String postalCode) { this.postalCode = postalCode; }
    public void setShippingAddress(String shippingAddress) { this.shippingAddress = shippingAddress; }
    public void setArtworkId(Long artworkId) { this.artworkId = artworkId; }
    public void setArtworkTitle(String artworkTitle) { this.artworkTitle = artworkTitle; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }
}
