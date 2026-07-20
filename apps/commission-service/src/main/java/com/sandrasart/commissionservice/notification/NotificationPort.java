package com.sandrasart.commissionservice.notification;

import com.sandrasart.commissionservice.entity.Commission;

// Port interface for outbound notifications — admin alerts and customer emails
public interface NotificationPort {

    // Notify admin when a new commission is submitted
    void notifyAdminNewCommission(Commission commission);

    // Notify customer when admin sends a reply
    void notifyCustomerReply(Commission commission);

    // Notify customer when commission status changes to Accepted or Closed
    void notifyCustomerStatusUpdate(Commission commission);
}
