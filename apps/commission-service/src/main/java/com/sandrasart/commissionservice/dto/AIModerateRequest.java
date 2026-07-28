package com.sandrasart.commissionservice.dto;

import jakarta.validation.constraints.NotBlank;

// Body for POST /admin/ai/moderate. Free text from a commission brief or admin draft.
// Goes to AIAssistanceController, then OpenRouterClient, then a soft advisory JSON response.
// Never blocks create or offer by itself. Desk staff decide whether to act on the result.
public class AIModerateRequest {

    // Customer or admin text checked for spam or offensive language. Advisory only.
    @NotBlank
    private String text;

    // Jackson reads this field from the admin desk JSON body.
    public String getText() { return text; }
    // Setter used by Spring validation binding before the controller method runs.
    public void setText(String text) { this.text = text; }
}
