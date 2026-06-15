package com.sandrasart.commissionservice.notification;

import com.sandrasart.commissionservice.entity.Commission;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "notification.mode", havingValue = "logging", matchIfMissing = true)
public class LoggingNotificationAdapter implements NotificationPort {

    private static final Logger log = LoggerFactory.getLogger(LoggingNotificationAdapter.class);

    @Override
    public void notifyAdminNewCommission(Commission commission) {
        log.info("New commission request #{} from {} {} <{}>",
                commission.getId(),
                commission.getFirstName(),
                commission.getLastName(),
                commission.getEmail());
    }
}
