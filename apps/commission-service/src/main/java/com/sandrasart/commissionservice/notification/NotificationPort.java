package com.sandrasart.commissionservice.notification;

import com.sandrasart.commissionservice.entity.Commission;

// Outbound email port for admin alerts and customer updates.
// GmailNotificationAdapter is the runtime implementation.
public interface NotificationPort {

    // Email hop right after public POST create saves the commission row.
    void notifyAdminNewCommission(Commission commission);

    // Email hop after public create so guests can track without an account.
    void notifyCustomerSubmitted(Commission commission);

    // Email hop after admin sends an offer with exact CAD price.
    void notifyCustomerOffer(Commission commission);

    // Email hop after admin declines (status becomes Closed).
    void notifyCustomerStatusUpdate(Commission commission);

    // Email hop after customer payment succeeds and work starts (In Progress).
    void notifyCustomerPaid(Commission commission);
}
