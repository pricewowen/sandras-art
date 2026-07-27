package com.sandrasart.artworkservice.storage;

import java.io.InputStream;

// Blob storage port between watermark step and artwork_images DB row.
// AzureBlobStorageService is the real hop. NoOpBlobStorageService refuses fake URLs.
public interface BlobStorageService {

    // Upload watermarked bytes, then return the public URL to persist on artwork_images.
    String upload(String blobName, InputStream data, long length, String contentType);

    // Remove blob by stored URL after gallery or artwork DB rows are gone.
    void delete(String blobUrl);
}
