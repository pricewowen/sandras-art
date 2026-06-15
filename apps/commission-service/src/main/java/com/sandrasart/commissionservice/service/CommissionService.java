package com.sandrasart.commissionservice.service;

import com.sandrasart.commissionservice.dto.CommissionRequest;
import com.sandrasart.commissionservice.entity.Commission;
import com.sandrasart.commissionservice.notification.NotificationPort;
import com.sandrasart.commissionservice.repository.CommissionRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CommissionService {

    private final CommissionRepository commissionRepository;
    private final NotificationPort notificationPort;

    public CommissionService(CommissionRepository commissionRepository,
                             NotificationPort notificationPort) {
        this.commissionRepository = commissionRepository;
        this.notificationPort = notificationPort;
    }

    public Commission submit(CommissionRequest req) {
        Commission c = new Commission();
        c.setFirstName(req.getFirstName());
        c.setLastName(req.getLastName());
        c.setEmail(req.getEmail());
        c.setPhone(req.getPhone());
        c.setCity(req.getCity());
        c.setPieceType(req.getPieceType());
        c.setDimensions(req.getDimensions());
        c.setColorPreferences(req.getColorPreferences());
        c.setStylePreferences(req.getStylePreferences());
        c.setTimeline(req.getTimeline());
        c.setBudgetRange(req.getBudgetRange());
        c.setDescription(req.getDescription());
        Commission saved = commissionRepository.save(c);
        notificationPort.notifyAdminNewCommission(saved);
        return saved;
    }

    public List<Commission> getAll() {
        return commissionRepository.findAll();
    }
}
