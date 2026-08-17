package com.sandrasart.commissionservice.storage;

// Fixed Azure container name for private commission reference photos.
// uploadImages writes into this container. Admin inbox reads the returned blob URLs.
public final class AzureBlobContainers {
    // Container name is a code constant, not an env var. Must already exist in the storage account.
    public static final String REFERENCES = "references";

    // Utility class only. No instances.
    private AzureBlobContainers() {}
}
