package com.sandrasart.commissionservice.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "commission_requests")
public class CommissionRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "first_name", nullable = false)
    private String firstName;

    @Column(name = "last_name", nullable = false)
    private String lastName;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false)
    private String phone;

    @Column(nullable = false)
    private String city;

    @Column(name = "piece_type", nullable = false)
    private String pieceType;

    private String dimensions;

    private BigDecimal height;
    private BigDecimal width;
    private BigDecimal length;

    @Column(name = "color_preferences")
    private String colorPreferences;

    @Column(name = "style_preferences")
    private String stylePreferences;

    @Column(nullable = false)
    private String timeline;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Column(name = "budget_range")
    private String budgetRange;

    @Column(nullable = false)
    private String description;

    @Column(name = "additional_notes")
    private String additionalNotes;

    @Column(nullable = false)
    private String status = "pending";

    @Column(name = "date_created", nullable = false)
    private LocalDateTime dateCreated = LocalDateTime.now();

    @Column(name = "date_updated", nullable = false)
    private LocalDateTime dateUpdated = LocalDateTime.now();

    
}
