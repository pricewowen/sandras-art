package com.sandrasart.orderservice.notification;

import com.sandrasart.orderservice.entity.ShopOrder;

// Outbound email port for shop order confirmations and status updates.
// Implemented by GmailNotificationAdapter. Soft-fails so SMTP outages do not roll back DB writes.
public interface NotificationPort {

    // Fired after internal create from artwork-service Stripe webhook.
    void notifyCustomerOrderCreated(ShopOrder order);

    // Fired after admin PATCH status when the status string actually changed.
    void notifyCustomerOrderStatusUpdate(ShopOrder order);
}
