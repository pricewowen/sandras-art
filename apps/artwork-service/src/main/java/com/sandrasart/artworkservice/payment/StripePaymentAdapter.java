package com.sandrasart.artworkservice.payment;

import com.sandrasart.payment.StripeCheckoutSessions;
import org.springframework.util.StringUtils;

// Thin Stripe adapter. Shared session create lives in libs/common-payment.
public class StripePaymentAdapter implements PaymentPort {

    private final String stripeSecretKey;
    private final String successUrl;
    private final String cancelUrl;

    public StripePaymentAdapter(String stripeSecretKey, String successUrl, String cancelUrl) {
        this.stripeSecretKey = stripeSecretKey;
        this.successUrl = successUrl;
        this.cancelUrl = cancelUrl;
    }

    @Override
    public CheckoutResult initiateCheckout(PaymentRequest request) {
        StripeCheckoutSessions.SessionResult session = StripeCheckoutSessions.createCadCardSession(
                stripeSecretKey,
                request.getAmount(),
                request.getDescription(),
                successUrl + "?id=" + request.getReferenceId(),
                cancelUrl + "?id=" + request.getReferenceId(),
                request.getCustomerEmail(),
                body -> {
                    StripeCheckoutSessions.addMetadata(body, "artworkId", request.getReferenceId());
                    StripeCheckoutSessions.addMetadata(body, "referenceId", request.getReferenceId());
                    StripeCheckoutSessions.addMetadata(
                            body,
                            "paymentType",
                            request.getPaymentType() != null ? request.getPaymentType() : "SHOP");
                    if (request.getCustomerEmail() != null && !request.getCustomerEmail().isBlank()) {
                        StripeCheckoutSessions.addMetadata(body, "customerEmail", request.getCustomerEmail());
                    }
                    StripeCheckoutSessions.addMetadata(body, "firstName", request.getFirstName());
                    StripeCheckoutSessions.addMetadata(body, "lastName", request.getLastName());
                    StripeCheckoutSessions.addMetadata(body, "phone", request.getPhone());
                    StripeCheckoutSessions.addMetadata(body, "artworkTitle", request.getDescription());
                    if (request.getAmount() != null) {
                        StripeCheckoutSessions.addMetadata(body, "totalAmount", request.getAmount().toPlainString());
                    }
                    if (StringUtils.hasText(request.getFulfillmentMethod())) {
                        StripeCheckoutSessions.addMetadata(
                                body,
                                "fulfillmentMethod",
                                request.getFulfillmentMethod().trim().toLowerCase());
                    }
                    StripeCheckoutSessions.addMetadata(body, "addressLine1", request.getAddressLine1());
                    StripeCheckoutSessions.addMetadata(body, "addressLine2", request.getAddressLine2());
                    StripeCheckoutSessions.addMetadata(body, "fulfillmentNotes", request.getFulfillmentNotes());
                },
                request.getReferenceId());
        return new CheckoutResult(session.success(), session.checkoutUrl(), session.message());
    }
}
