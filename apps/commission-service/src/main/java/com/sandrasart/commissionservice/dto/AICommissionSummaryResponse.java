package com.sandrasart.commissionservice.dto;

// Draft summary for admin to scan quickly — never auto-applied anywhere.
public class AICommissionSummaryResponse {
    private final boolean draft = true;
    private final String summary;

    public AICommissionSummaryResponse(String summary) {
        this.summary = summary;
    }

    public boolean isDraft() { return draft; }
    public String getSummary() { return summary; }
}