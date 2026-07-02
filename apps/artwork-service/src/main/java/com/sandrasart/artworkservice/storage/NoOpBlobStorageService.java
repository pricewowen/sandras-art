package com.sandrasart.artworkservice.storage;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

import java.io.InputStream;

@Service
@ConditionalOnProperty(name = "azure.storage.enabled", havingValue = "false", matchIfMissing = true)
public class NoOpBlobStorageService implements BlobStorageService {

    private static final Logger log = LoggerFactory.getLogger(NoOpBlobStorageService.class);

    @Override
    public String upload(String blobName, InputStream data, long length, String contentType) {
        log.warn("Blob upload skipped (azure.storage.enabled=false): {}", blobName);
        return "https://placeholder.local/" + blobName;
    }

    @Override
    public void delete(String blobUrl) {
        log.warn("Blob delete skipped (azure.storage.enabled=false): {}", blobUrl);
    }
}
