package com.sandrasart.commissionservice.dto;

public class AIModerateResponse {
    private final boolean flagged;
    private final String reason;
    private final String confidence;

    public AIModerateResponse(boolean flagged, String reason, String confidence) {
        this.flagged = flagged;
        this.reason = reason;
        this.confidence = confidence;
    }

    public boolean isFlagged() { return flagged; }
    public String getReason() { return reason; }
    public String getConfidence() { return confidence; }
}