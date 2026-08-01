package com.sandrasart.commissionservice.dto;

// Draft customer message for admin review. Never auto-sent.
public class AICommissionDraftReplyResponse {

    // Always true so the frontend can label this as AI draft, not studio truth.
    private final boolean draft = true;
    // Short message the admin may copy into the reply field. Null on soft-fail.
    private final String message;

    public AICommissionDraftReplyResponse(String message) {
        this.message = message;
    }

    public boolean isDraft() {
        return draft;
    }

    public String getMessage() {
        return message;
    }
}
