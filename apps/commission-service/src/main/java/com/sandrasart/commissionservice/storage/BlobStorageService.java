package com.sandrasart.commissionservice.storage;

import java.io.InputStream;

// Blob upload port for raw reference photos after token check
public interface BlobStorageService {
    // Upload to references container. No watermark. Returns blob URL for DB row
    String uploadReference(String blobName, InputStream data, long length, String contentType);
}
