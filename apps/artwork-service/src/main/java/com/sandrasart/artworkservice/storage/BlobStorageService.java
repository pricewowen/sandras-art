package com.sandrasart.artworkservice.storage;

import java.io.InputStream;

// Blob storage port between watermark step and artwork_images DB row
public interface BlobStorageService {

    // Upload watermarked bytes and return the public URL to persist
    String upload(String blobName, InputStream data, long length, String contentType);

    // Remove blob by stored URL after DB rows are gone
    void delete(String blobUrl);
}
