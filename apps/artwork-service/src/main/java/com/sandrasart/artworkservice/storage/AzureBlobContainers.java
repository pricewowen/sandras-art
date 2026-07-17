package com.sandrasart.artworkservice.storage;

/**
 * Azure Blob container names — code constants, not env vars.
 * These are non-secret folder labels; account keys stay in env.
 */
public final class AzureBlobContainers {

    /** Public catalog images (shop + portfolio). */
    public static final String ARTWORKS = "artworks";

    /** Private customer commission reference photos. */
    public static final String REFERENCES = "references";

    private AzureBlobContainers() {}
}
