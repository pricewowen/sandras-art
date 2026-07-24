package com.sandrasart.orderservice.notification;

import com.sandrasart.orderservice.entity.ShopOrder;

// Outbound email port for shop order confirmations
public interface NotificationPort {

    // Fired after order create (JWT checkout or Stripe internal create)
    void notifyCustomerOrderCreated(ShopOrder order);
}
