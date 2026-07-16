package com.sandrasart.commissionservice.storage;

import java.io.InputStream;

public interface BlobStorageService {
    /** Upload to the references container; returns the blob URL (no watermark). */
    String uploadReference(String blobName, InputStream data, long length, String contentType);
}
