package com.sandrasart.commissionservice.dto;

import jakarta.validation.constraints.NotBlank;

// Body for POST /admin/ai/moderate. Free text from a commission brief or admin draft.
public class AIModerateRequest {

    // Customer or admin text checked for spam or offensive language. Advisory only.
    @NotBlank
    private String text;

    public String getText() { return text; }
    public void setText(String text) { this.text = text; }
}
