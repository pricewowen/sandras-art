package com.sandrasart.artworkservice.dto;

import java.util.List;

// Draft suggestion — admin reviews and edits before saving, never auto-applied.
public class AIDescribeResponse {
    private final boolean draft = true;
    private final String description;
    private final List<String> tags;

    public AIDescribeResponse(String description, List<String> tags) {
        this.description = description;
        this.tags = tags;
    }

    public boolean isDraft() { return draft; }
    public String getDescription() { return description; }
    public List<String> getTags() { return tags; }
}