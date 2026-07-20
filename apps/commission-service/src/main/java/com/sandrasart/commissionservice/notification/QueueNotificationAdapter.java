package com.sandrasart.commissionservice.notification;

import com.sandrasart.commissionservice.entity.Commission;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/** Placeholder for async queue-based notifications (SQS, Service Bus, Kafka). */
@Component
@ConditionalOnProperty(name = "notification.mode", havingValue = "queue")
public class QueueNotificationAdapter implements NotificationPort {

    private static final Logger log = LoggerFactory.getLogger(QueueNotificationAdapter.class);

    @Override
    public void notifyAdminNewCommission(Commission commission) {
        log.info("[QUEUE STUB] New commission #{}", commission.getId());
    }

    @Override
    public void notifyCustomerReply(Commission commission) {
        log.info("[QUEUE STUB] Reply for commission #{} to <{}>", commission.getId(), commission.getEmail());
    }

    @Override
    public void notifyCustomerStatusUpdate(Commission commission) {
        log.info("[QUEUE STUB] Status update ({}) for commission #{} to <{}>",
                commission.getStatus(), commission.getId(), commission.getEmail());
    }
}
