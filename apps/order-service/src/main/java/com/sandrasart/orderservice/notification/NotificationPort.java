package com.sandrasart.orderservice.notification;

import com.sandrasart.orderservice.entity.ShopOrder;

// Outbound email port for shop order confirmations
public interface NotificationPort {

    // Fired after order create (Stripe internal create)
    void notifyCustomerOrderCreated(ShopOrder order);

    // Fired after admin changes fulfillment status
    void notifyCustomerOrderStatusUpdate(ShopOrder order);
}
