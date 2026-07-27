package com.sandrasart.commissionservice.payment;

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
        String returnId = StringUtils.hasText(request.getPublicCode())
                ? request.getPublicCode()
                : request.getReferenceId();

        StripeCheckoutSessions.SessionResult session = StripeCheckoutSessions.createCadCardSession(
                stripeSecretKey,
                request.getAmount(),
                request.getDescription(),
                successUrl + "?id=" + returnId,
                cancelUrl + "?id=" + returnId,
                request.getCustomerEmail(),
                body -> {
                    StripeCheckoutSessions.addMetadata(body, "commissionId", request.getReferenceId());
                    StripeCheckoutSessions.addMetadata(body, "referenceId", request.getReferenceId());
                    StripeCheckoutSessions.addMetadata(body, "paymentType", "COMMISSION");
                    if (StringUtils.hasText(request.getPublicCode())) {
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
        return new CheckoutResult(session.success(), session.checkoutUrl(), session.message());
    }
}
