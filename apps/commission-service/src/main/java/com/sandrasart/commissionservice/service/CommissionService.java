package com.sandrasart.commissionservice.service;

import com.sandrasart.commissionservice.dto.CommissionRequest;
import com.sandrasart.commissionservice.dto.CommissionReplyRequest;
import com.sandrasart.commissionservice.dto.CommissionStatusRequest;
import com.sandrasart.commissionservice.dto.PagedResponse;
import com.sandrasart.commissionservice.entity.Commission;
import com.sandrasart.commissionservice.notification.NotificationPort;
import com.sandrasart.commissionservice.repository.CommissionRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

// Business logic for commission submission, retrieval, reply, and status transitions
@Service
public class CommissionService {

    private final CommissionRepository commissionRepository;
    private final NotificationPort notificationPort;

    // Injects commission repository and notification port
    public CommissionService(CommissionRepository commissionRepository,
                             NotificationPort notificationPort) {
        this.commissionRepository = commissionRepository;
        this.notificationPort = notificationPort;
    }

    // Persist a new commission submission and notify admin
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

    // Return paginated commissions, optionally filtered by status; sorted by date_created desc
    public PagedResponse<Commission> getAll(String status, int page, int size) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by("dateCreated").descending());
        Page<Commission> result;
        if (status != null && !status.isBlank()) {
            result = commissionRepository.findByStatus(status, pageRequest);
        } else {
            result = commissionRepository.findAll(pageRequest);
        }
        return new PagedResponse<>(result.getContent(), page, size, result.getTotalElements());
    }

    // Fetch a single commission by id; transition New -> In review on first open
    public Commission getById(Long id) {
        Commission c = commissionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Commission not found"));
        if ("New".equals(c.getStatus())) {
            c.setStatus("In review");
            c.setDateUpdated(LocalDateTime.now());
            commissionRepository.save(c);
        }
        return c;
    }

    // Persist admin reply, transition to In review, and notify customer via email
    public Commission reply(Long id, CommissionReplyRequest req) {
        Commission c = commissionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Commission not found"));
        c.setAdminReply(req.getMessage());
        c.setStatus("In review");
        c.setDateUpdated(LocalDateTime.now());
        Commission saved = commissionRepository.save(c);
        notificationPort.notifyCustomerReply(saved);
        return saved;
    }

    // Apply Accept -> Accepted or Reject -> Expired status transition
    public Commission updateStatus(Long id, CommissionStatusRequest req) {
        Commission c = commissionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Commission not found"));
        switch (req.getAction()) {
            case "Accept" -> c.setStatus("Accepted");
            case "Reject" -> c.setStatus("Expired");
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Invalid action. Use Accept or Reject");
        }
        c.setDateUpdated(LocalDateTime.now());
        return commissionRepository.save(c);
    }
}
