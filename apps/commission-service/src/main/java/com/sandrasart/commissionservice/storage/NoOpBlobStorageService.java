package com.sandrasart.commissionservice.storage;

import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.io.InputStream;

// Active when Azure is disabled or account key is missing.
// Fails the blob hop so local DB never stores fake URLs.
@Service
@ConditionalOnExpression(
        "!'${azure.storage.enabled:false}'.equals('true') || !T(org.springframework.util.StringUtils).hasText('${azure.storage.account-key:}')"
)
public class NoOpBlobStorageService implements BlobStorageService {

    // Fails fast so local dev never stores fake blob URLs.
    @Override
    public String uploadReference(String blobName, InputStream data, long length, String contentType) {
        throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Reference image upload is not configured (Azure Blob Storage disabled).");
    }
}
