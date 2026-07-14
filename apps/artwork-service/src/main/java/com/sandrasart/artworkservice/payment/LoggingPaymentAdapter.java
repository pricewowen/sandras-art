package com.sandrasart.artworkservice.payment;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

// Logging stub for payment processing — replace with HelcimPaymentAdapter when merchant account is live (PROJ-325)
@Component
@ConditionalOnProperty(name = "payment.mode", havingValue = "logging", matchIfMissing = true)
public class LoggingPaymentAdapter implements PaymentPort {

    private static final Logger log = LoggerFactory.getLogger(LoggingPaymentAdapter.class);

    // Logs the payment intent and returns a mock success result — no real transaction is created
    @Override
    public CheckoutResult initiateCheckout(PaymentRequest request) {
        log.info("[PAYMENT STUB] Checkout initiated — type: {}, reference: {}, amount: CAD {}, customer: {}",
                request.getPaymentType(),
                request.getReferenceId(),
                request.getAmount(),
                request.getCustomerEmail());
        return CheckoutResult.stub(
                String.format("Stub checkout logged for %s reference %s — CAD %s",
                        request.getPaymentType(),
                        request.getReferenceId(),
                        request.getAmount())
        );
    }
}
