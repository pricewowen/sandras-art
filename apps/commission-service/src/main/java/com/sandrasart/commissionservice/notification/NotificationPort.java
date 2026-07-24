package com.sandrasart.commissionservice.notification;

import com.sandrasart.commissionservice.entity.Commission;

// Outbound email port for admin alerts and customer updates
public interface NotificationPort {

    // Fired right after public POST create saves the commission row
    void notifyAdminNewCommission(Commission commission);

    // Fired after public create so guests can track without an account
    void notifyCustomerSubmitted(Commission commission);

    // Fired after admin POST reply while still New
    void notifyCustomerReply(Commission commission);

    // Fired after admin sends an offer with exact CAD price
    void notifyCustomerOffer(Commission commission);

    // Fired after admin declines (Closed)
    void notifyCustomerStatusUpdate(Commission commission);

    // Fired after customer payment succeeds and work starts
    void notifyCustomerPaid(Commission commission);
}
