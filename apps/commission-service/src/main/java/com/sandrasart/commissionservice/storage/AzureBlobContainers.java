package com.sandrasart.commissionservice.storage;

// Fixed Azure container name for private reference photos.
public final class AzureBlobContainers {
    // Same container name used by artwork-service for legacy delete parsing.
    public static final String REFERENCES = "references";

    private AzureBlobContainers() {}
}
