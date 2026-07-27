package com.sandrasart.commissionservice.dto;

// Soft moderation result for admin UI. Never blocks create or offer by itself.
public class AIModerateResponse {

    // True when the model thinks the text needs a human look.
    private final boolean flagged;
    // Short explanation when flagged. Empty string when clean.
    private final String reason;
    // Model confidence label: low, medium, or high.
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
