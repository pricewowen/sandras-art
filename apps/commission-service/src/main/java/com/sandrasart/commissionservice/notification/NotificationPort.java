package com.sandrasart.commissionservice.notification;

import com.sandrasart.commissionservice.entity.Commission;

public interface NotificationPort {

    void notifyAdminNewCommission(Commission commission);
}
