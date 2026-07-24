package com.sandrasart.commissionservice.dto;

import java.util.List;

// Draft flags for admin review — never auto-sent to the customer.
public class AICommissionCheckResponse {
    private final boolean draft = true;
    private final List<String> flaggedFields;
    private final List<String> suggestedQuestions;

    public AICommissionCheckResponse(List<String> flaggedFields, List<String> suggestedQuestions) {
        this.flaggedFields = flaggedFields;
        this.suggestedQuestions = suggestedQuestions;
    }

    public boolean isDraft() { return draft; }
    public List<String> getFlaggedFields() { return flaggedFields; }
    public List<String> getSuggestedQuestions() { return suggestedQuestions; }
}