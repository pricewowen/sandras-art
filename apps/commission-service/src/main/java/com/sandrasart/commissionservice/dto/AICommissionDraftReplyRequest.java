package com.sandrasart.commissionservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

// Body for POST /admin/ai/commission-draft-reply/{id}.
// Decision and optional offer seed the customer-facing message draft.
public class AICommissionDraftReplyRequest {

    // accept | decline — matches the admin response form.
    @NotBlank
    @Pattern(regexp = "accept|decline", message = "decision must be accept or decline")
    private String decision;

    // CAD offer when accepting. Null or blank for decline.
    private String offerAmount;

    public String getDecision() {
        return decision;
    }

    public void setDecision(String decision) {
        this.decision = decision;
    }

    public String getOfferAmount() {
        return offerAmount;
    }

    public void setOfferAmount(String offerAmount) {
        this.offerAmount = offerAmount;
    }
}
