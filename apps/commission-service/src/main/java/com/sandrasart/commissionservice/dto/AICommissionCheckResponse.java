package com.sandrasart.commissionservice.dto;

import java.util.List;

// Draft flags for admin review. Never auto-sent to the customer.
public class AICommissionCheckResponse {

    // Always true so the frontend can label this as AI draft, not studio truth.
    private final boolean draft = true;
    // Short field names the model thinks are missing or vague.
    private final List<String> flaggedFields;
    // Follow-up questions the admin may copy into an offer or decline reply.
    private final List<String> suggestedQuestions;

    public AICommissionCheckResponse(List<String> flaggedFields, List<String> suggestedQuestions) {
        this.flaggedFields = flaggedFields;
        this.suggestedQuestions = suggestedQuestions;
    }

    public boolean isDraft() { return draft; }
    public List<String> getFlaggedFields() { return flaggedFields; }
    public List<String> getSuggestedQuestions() { return suggestedQuestions; }
}
