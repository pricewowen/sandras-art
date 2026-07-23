package com.sandrasart.commissionservice.notification;

import com.sandrasart.commissionservice.entity.Commission;

// Outbound email port for admin alerts and customer updates
public interface NotificationPort {

    // Fired right after public POST create saves the commission row
    void notifyAdminNewCommission(Commission commission);

    // Fired after admin POST reply sets status to In Progress
    void notifyCustomerReply(Commission commission);

    // Fired after admin PATCH status Accept or Reject
    void notifyCustomerStatusUpdate(Commission commission);
}
