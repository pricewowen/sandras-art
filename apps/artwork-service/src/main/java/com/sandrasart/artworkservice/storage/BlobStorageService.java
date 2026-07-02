package com.sandrasart.artworkservice.storage;

import java.io.InputStream;

/** Uploads artwork images to cloud blob storage. */
public interface BlobStorageService {

    /** Uploads a file and returns the public URL stored in artwork_images. */
    String upload(String blobName, InputStream data, long length, String contentType);

    /** Deletes a blob given its stored URL (no-op if not exist). */
    void delete(String blobUrl);
}
