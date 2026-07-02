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
        log.info("Queue notification stub for commission #{}", commission.getId());
    }

    @Override
    public void notifyCustomerReply(Commission commission) {
        log.info("Queue reply stub for commission #{} to <{}>", commission.getId(), commission.getEmail());
    }
}
