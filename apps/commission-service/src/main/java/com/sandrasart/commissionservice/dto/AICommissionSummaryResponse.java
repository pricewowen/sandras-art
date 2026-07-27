package com.sandrasart.commissionservice.dto;

// Draft summary for admin inbox scan. Never auto-applied to the commission row.
public class AICommissionSummaryResponse {

    // Always true so the frontend can label this as AI draft, not studio truth.
    private final boolean draft = true;
    // Two or three sentence scan of what the customer asked for. Null on soft-fail.
    private final String summary;

    public AICommissionSummaryResponse(String summary) {
        this.summary = summary;
    }

    public boolean isDraft() { return draft; }
    public String getSummary() { return summary; }
}
