package com.sandrasart.commissionservice.storage;

import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.io.InputStream;

// Fallback when Azure is disabled or account key is blank.
// Blocks fake upload URLs so commission reference rows never point at invented storage.
@Service
@ConditionalOnExpression(
        // Bean activates when azure.storage.enabled is false or account key is blank.
        "!'${azure.storage.enabled:false}'.equals('true') || !T(org.springframework.util.StringUtils).hasText('${azure.storage.account-key:}')"
)
public class NoOpBlobStorageService implements BlobStorageService {

    // Fails fast so public create cannot finish the blob then DB image hop without real storage.
    @Override
    public String uploadReference(String blobName, InputStream data, long length, String contentType) {
        throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Reference image upload is not configured (Azure Blob Storage disabled).");
    }
}
