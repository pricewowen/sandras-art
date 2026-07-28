package com.sandrasart.artworkservice.payment;

import com.sandrasart.payment.StripeCheckoutSessions;
import org.springframework.util.StringUtils;

// Shop Stripe adapter. Implements PaymentPort for artwork checkout.
// Session create lives in libs/common-payment. This class only builds shop metadata and return URLs.
// Wired by PaymentConfig when STRIPE_SECRET_KEY is set. ArtworkController calls initiateCheckout.
public class StripePaymentAdapter implements PaymentPort {

    private final String stripeSecretKey;
    // Frontend success/cancel pages. Query id is the artwork id so the page can reload the piece.
    private final String successUrl;
    private final String cancelUrl;

    public StripePaymentAdapter(String stripeSecretKey, String successUrl, String cancelUrl) {
        this.stripeSecretKey = stripeSecretKey;
        this.successUrl = successUrl;
        this.cancelUrl = cancelUrl;
    }

    // Builds a CAD Checkout Session then returns the hosted URL for the browser redirect.
    // Metadata is read later by StripeWebhookController after payment succeeds.
    @Override
    public CheckoutResult initiateCheckout(PaymentRequest request) {
        StripeCheckoutSessions.SessionResult session = StripeCheckoutSessions.createCadCardSession(
                stripeSecretKey,
                request.getAmount(),
                // Line item name shown on the Stripe Checkout page (artwork title).
                request.getDescription(),
                successUrl + "?id=" + request.getReferenceId(),
                cancelUrl + "?id=" + request.getReferenceId(),
                request.getCustomerEmail(),
                body -> {
                    // Webhook uses artworkId / referenceId to mark the piece sold and create the order.
                    StripeCheckoutSessions.addMetadata(body, "artworkId", request.getReferenceId());
                    StripeCheckoutSessions.addMetadata(body, "referenceId", request.getReferenceId());
                    // Defaults to SHOP when the controller did not set a more specific paymentType.
                    StripeCheckoutSessions.addMetadata(
                            body,
                            "paymentType",
                            request.getPaymentType() != null ? request.getPaymentType() : "SHOP");
                    if (request.getCustomerEmail() != null && !request.getCustomerEmail().isBlank()) {
                        StripeCheckoutSessions.addMetadata(body, "customerEmail", request.getCustomerEmail());
                    }
                    // Buyer and fulfillment fields become the order row after webhook then order-service.
                    StripeCheckoutSessions.addMetadata(body, "firstName", request.getFirstName());
                    StripeCheckoutSessions.addMetadata(body, "lastName", request.getLastName());
                    StripeCheckoutSessions.addMetadata(body, "phone", request.getPhone());
                    StripeCheckoutSessions.addMetadata(body, "artworkTitle", request.getDescription());
                    if (request.getAmount() != null) {
                        StripeCheckoutSessions.addMetadata(body, "totalAmount", request.getAmount().toPlainString());
                    }
                    if (StringUtils.hasText(request.getFulfillmentMethod())) {
                        // Normalized lowercase so order-service compares pickup vs ship consistently.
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
        // Maps shared SessionResult into the service-local CheckoutResult DTO.
        return new CheckoutResult(session.success(), session.checkoutUrl(), session.message());
    }
}
