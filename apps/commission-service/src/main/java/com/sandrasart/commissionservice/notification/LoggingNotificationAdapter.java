package com.sandrasart.commissionservice.notification;

import com.sandrasart.commissionservice.entity.Commission;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

// Logging stub for notifications — active when notification.mode=logging
@Component
@ConditionalOnProperty(name = "notification.mode", havingValue = "logging", matchIfMissing = true)
public class LoggingNotificationAdapter implements NotificationPort {

    private static final Logger log = LoggerFactory.getLogger(LoggingNotificationAdapter.class);

    // Log admin alert when a new commission is submitted
    @Override
    public void notifyAdminNewCommission(Commission commission) {
        log.info("[STUB] New commission #{} from {} {} <{}>",
                commission.getId(),
                commission.getFirstName(),
                commission.getLastName(),
                commission.getEmail());
    }

    // Log customer reply email stub
    @Override
    public void notifyCustomerReply(Commission commission) {
        log.info("[STUB] Reply email to <{}> for commission #{}: {}",
                commission.getEmail(),
                commission.getId(),
                commission.getAdminReply());
    }

    // Log customer status update stub
    @Override
    public void notifyCustomerStatusUpdate(Commission commission) {
        log.info("[STUB] Status update ({}) email to <{}> for commission #{}",
                commission.getStatus(),
                commission.getEmail(),
                commission.getId());
    }
}
