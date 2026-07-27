package com.sandrasart.artworkservice.dto;

import java.util.List;

// Draft suggestion — admin reviews and accepts/ignores, never auto-applied.
public class AICategorizeResponse {
    private final boolean draft = true;
    private final String category;
    private final List<String> tags;

    public AICategorizeResponse(String category, List<String> tags) {
        this.category = category;
        this.tags = tags;
    }

    public boolean isDraft() { return draft; }
    public String getCategory() { return category; }
    public List<String> getTags() { return tags; }
}