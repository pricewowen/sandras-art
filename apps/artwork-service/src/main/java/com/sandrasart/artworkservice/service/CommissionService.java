package com.sandrasart.artworkservice.service;

import com.sandrasart.artworkservice.dto.CommissionRequest;
import com.sandrasart.artworkservice.entity.Commission;
import com.sandrasart.artworkservice.repository.CommissionRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CommissionService {

    private final CommissionRepository commissionRepository;

    public CommissionService(CommissionRepository commissionRepository) {
        this.commissionRepository = commissionRepository;
    }

    public Commission submit(CommissionRequest req) {
        Commission c = new Commission();
        c.setCustomerId(req.getCustomerId());
        c.setDescription(req.getDescription());
        c.setMedium(req.getMedium());
        c.setDimensions(req.getDimensions());
        c.setBudgetRange(req.getBudgetRange());
        c.setTimeline(req.getTimeline());
        return commissionRepository.save(c);
    }

    public List<Commission> getAll() {
        return commissionRepository.findAll();
    }
}
