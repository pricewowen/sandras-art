package com.sandrasart.commissionservice.service;

import com.sandrasart.commissionservice.dto.CommissionRequest;
import com.sandrasart.commissionservice.entity.Commission;
import com.sandrasart.commissionservice.repository.CommissionRepository;
import org.springframework.stereotype.Service;

import java.util.List;

// Service layer handling commission business logic
@Service
public class CommissionService {

    private final CommissionRepository commissionRepository;

    // Injects the commission repository
    public CommissionService(CommissionRepository commissionRepository) {
        this.commissionRepository = commissionRepository;
    }

    // Persists a new commission request from the wireframe field set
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
        // TODO PROJ-96: stub email notification to admin on new request
        return commissionRepository.save(c);
    }

    // Returns all commission requests for admin view
    public List<Commission> getAll() {
        return commissionRepository.findAll();
    }
}
