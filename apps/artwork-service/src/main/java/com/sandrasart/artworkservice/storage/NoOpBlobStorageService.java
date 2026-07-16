package com.sandrasart.artworkservice.storage;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.stereotype.Service;

import java.io.InputStream;

/**
 * Local/dev fallback when Azure Blob is disabled or credentials are missing.
 */
@Service
@ConditionalOnExpression(
        "!'${azure.storage.enabled:false}'.equals('true') || !T(org.springframework.util.StringUtils).hasText('${azure.storage.account-key:}')"
)
public class NoOpBlobStorageService implements BlobStorageService {

    private static final Logger log = LoggerFactory.getLogger(NoOpBlobStorageService.class);

    @Override
    public String upload(String blobName, InputStream data, long length, String contentType) {
    throw new IllegalStateException(
        "Azure Blob is not configured; refusing to invent a storage URL for " + blobName);
  }

    @Override
    public void delete(String blobUrl) {
        log.warn("Blob delete skipped (Azure Blob not configured): {}", blobUrl);
    }
}
