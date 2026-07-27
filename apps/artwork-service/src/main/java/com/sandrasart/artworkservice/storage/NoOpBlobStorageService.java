package com.sandrasart.artworkservice.storage;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.stereotype.Service;

import java.io.InputStream;

// Fallback when Azure is disabled or missing credentials. Blocks fake upload URLs.
// Active when azure.storage.enabled is false or the account key is blank.
@Service
@ConditionalOnExpression(
        // Bean activates when azure.storage.enabled is false or account key is blank.
        "!'${azure.storage.enabled:false}'.equals('true') || !T(org.springframework.util.StringUtils).hasText('${azure.storage.account-key:}')"
)
public class NoOpBlobStorageService implements BlobStorageService {

    private static final Logger log = LoggerFactory.getLogger(NoOpBlobStorageService.class);

    // Fails fast so DB never stores a made-up blob URL without real storage.
    // Admin create or update cannot complete the watermark then blob then DB image hop.
    @Override
    public String upload(String blobName, InputStream data, long length, String contentType) {
        throw new IllegalStateException(
                "Azure Blob is not configured; refusing to invent a storage URL for " + blobName);
    }

    // Safe no-op when Azure was never configured for this environment.
    @Override
    public void delete(String blobUrl) {
        log.warn("Blob delete skipped (Azure Blob not configured): {}", blobUrl);
    }
}
