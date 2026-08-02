package com.sandrasart.artworkservice.dto;

import com.sandrasart.common.Emails;
import com.sandrasart.common.PersonNames;
import com.sandrasart.common.ValidSandrasEmail;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// Buyer details for starting Stripe checkout on an available shop artwork.
// ArtworkController validates this, then builds PaymentRequest for the payment port.
public class CheckoutRequest {

    // Allowed fulfillment values. Case insensitive pickup or dropoff.
    public static final String FULFILLMENT_PATTERN = "^(?i)(pickup|dropoff)$";

    // Receipt and Stripe customer email. Also stamped onto the shop order later.
    @NotBlank
    @ValidSandrasEmail
    @Size(max = Emails.MAX_LENGTH)
    private String customerEmail;

    // Buyer first name. Letters plus optional space, hyphen, or apostrophe.
    // Passed through Stripe metadata, then into order-service create.
    @NotBlank
    @Size(min = PersonNames.MIN_LENGTH, max = PersonNames.MAX_LENGTH)
    @Pattern(regexp = PersonNames.NAME_PATTERN, message = "First name can only include letters, spaces, hyphens, and apostrophes")
    private String firstName;

    // Buyer last name. Passed through checkout metadata into order creation.
    @NotBlank
    @Size(min = PersonNames.MIN_LENGTH, max = PersonNames.MAX_LENGTH)
    @Pattern(regexp = PersonNames.NAME_PATTERN, message = "Last name can only include letters, spaces, hyphens, and apostrophes")
    private String lastName;

    // Optional contact phone for fulfillment follow-up.
    @Size(max = 20)
    private String phone;

    // pickup or dropoff. Dropoff expects address fields from the buyer.
    @NotBlank
    @Size(max = 20)
    @Pattern(regexp = FULFILLMENT_PATTERN, message = "Fulfillment must be pickup or dropoff")
    private String fulfillmentMethod;

    // Street address for dropoff. Optional for pickup.
    @Size(max = 200)
    private String addressLine1;

    // Apartment, suite, or extra address line for dropoff.
    @Size(max = 200)
    private String addressLine2;

    // Free-text notes for Sandra or the fulfillment hop after payment.
    @Size(max = 500)
    private String fulfillmentNotes;

    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = Emails.normalize(customerEmail); }

    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = PersonNames.normalize(firstName); }

    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = PersonNames.normalize(lastName); }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getFulfillmentMethod() { return fulfillmentMethod; }
    public void setFulfillmentMethod(String fulfillmentMethod) { this.fulfillmentMethod = fulfillmentMethod; }

    public String getAddressLine1() { return addressLine1; }
    public void setAddressLine1(String addressLine1) { this.addressLine1 = addressLine1; }

    public String getAddressLine2() { return addressLine2; }
    public void setAddressLine2(String addressLine2) { this.addressLine2 = addressLine2; }

    public String getFulfillmentNotes() { return fulfillmentNotes; }
    public void setFulfillmentNotes(String fulfillmentNotes) { this.fulfillmentNotes = fulfillmentNotes; }
}
