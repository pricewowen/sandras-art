package com.sandrasart.commissionservice.notification;

import com.sandrasart.commissionservice.entity.Commission;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

// Logging stub for notifications — replace with SendGrid adapter for production (PROJ-96)
@Component
@ConditionalOnProperty(name = "notification.mode", havingValue = "logging", matchIfMissing = true)
public class LoggingNotificationAdapter implements NotificationPort {

    private static final Logger log = LoggerFactory.getLogger(LoggingNotificationAdapter.class);

    // Log admin alert when a new commission is submitted
    @Override
    public void notifyAdminNewCommission(Commission commission) {
        log.info("New commission request #{} from {} {} <{}>",
                commission.getId(),
                commission.getFirstName(),
                commission.getLastName(),
                commission.getEmail());
    }

    // Log customer reply email stub — wire to SendGrid in PROJ-96
    @Override
    public void notifyCustomerReply(Commission commission) {
        log.info("[STUB] Reply email to customer <{}> for commission #{}: {}",
                commission.getEmail(),
                commission.getId(),
                commission.getAdminReply());
    }
}
