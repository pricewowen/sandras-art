package com.sandrasart.commissionservice.dto;

import jakarta.validation.constraints.NotBlank;

public class AIModerateRequest {
    @NotBlank
    private String text;

    public String getText() { return text; }
    public void setText(String text) { this.text = text; }
}