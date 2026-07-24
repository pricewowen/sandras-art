package com.sandrasart.commissionservice.storage;

import java.io.InputStream;

// Blob upload port for raw reference photos after token check.
// AzureBlobStorageService or NoOpBlobStorageService is selected by config.
public interface BlobStorageService {
    // Blob hop into the references container. No watermark. Returns blob URL for DB row.
    String uploadReference(String blobName, InputStream data, long length, String contentType);
}
