package com.sandrasart.commissionservice.payment;

import com.sandrasart.payment.StripeCheckoutSessions;
import org.springframework.util.StringUtils;

// Commission Stripe adapter. Implements PaymentPort for offer checkout.
// Session create lives in libs/common-payment. This class only builds commission metadata and return URLs.
// Wired by PaymentConfig when STRIPE_SECRET_KEY is set. Commission checkout endpoint calls initiateCheckout.
public class StripePaymentAdapter implements PaymentPort {

    private final String stripeSecretKey;
    // Frontend success/cancel pages. Query id prefers publicCode so guests can track without a UUID.
    private final String successUrl;
    private final String cancelUrl;

    public StripePaymentAdapter(String stripeSecretKey, String successUrl, String cancelUrl) {
        this.stripeSecretKey = stripeSecretKey;
        this.successUrl = successUrl;
        this.cancelUrl = cancelUrl;
    }

    // Builds a CAD Checkout Session then returns the hosted URL for the browser redirect.
    // Metadata is read later by the commission Stripe webhook after payment succeeds.
    @Override
    public CheckoutResult initiateCheckout(PaymentRequest request) {
        // Guest and email links use publicCode. Fall back to internal id when code is missing.
        String returnId = StringUtils.hasText(request.getPublicCode())
                ? request.getPublicCode()
                : request.getReferenceId();

        StripeCheckoutSessions.SessionResult session = StripeCheckoutSessions.createCadCardSession(
                stripeSecretKey,
                request.getAmount(),
                // Line item name shown on the Stripe Checkout page (commission / offer label).
                request.getDescription(),
                successUrl + "?id=" + returnId,
                cancelUrl + "?id=" + returnId,
                request.getCustomerEmail(),
                body -> {
                    // Webhook uses commissionId / referenceId to mark the request paid.
                    StripeCheckoutSessions.addMetadata(body, "commissionId", request.getReferenceId());
                    StripeCheckoutSessions.addMetadata(body, "referenceId", request.getReferenceId());
                    StripeCheckoutSessions.addMetadata(body, "paymentType", "COMMISSION");
                    if (StringUtils.hasText(request.getPublicCode())) {
                        // Public code stays on the session for guest track/pay email links.
                        StripeCheckoutSessions.addMetadata(body, "publicCode", request.getPublicCode());
                    }
                    if (request.getCustomerEmail() != null && !request.getCustomerEmail().isBlank()) {
                        StripeCheckoutSessions.addMetadata(body, "customerEmail", request.getCustomerEmail());
                    }
                    StripeCheckoutSessions.addMetadata(body, "firstName", request.getFirstName());
                    StripeCheckoutSessions.addMetadata(body, "lastName", request.getLastName());
                    if (request.getAmount() != null) {
                        StripeCheckoutSessions.addMetadata(body, "totalAmount", request.getAmount().toPlainString());
                    }
                },
                request.getReferenceId());
        // Maps shared SessionResult into the service-local CheckoutResult DTO.
        return new CheckoutResult(session.success(), session.checkoutUrl(), session.message());
    }
}
