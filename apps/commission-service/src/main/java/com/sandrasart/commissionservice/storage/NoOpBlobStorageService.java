package com.sandrasart.commissionservice.storage;

import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.io.InputStream;

/**
 * Local/dev fallback when Azure Blob is disabled or credentials are missing.
 */
@Service
@ConditionalOnExpression(
        "!'${azure.storage.enabled:false}'.equals('true') || !T(org.springframework.util.StringUtils).hasText('${azure.storage.account-key:}')"
)
public class NoOpBlobStorageService implements BlobStorageService {

    @Override
    public String uploadReference(String blobName, InputStream data, long length, String contentType) {
        throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Reference image upload is not configured (Azure Blob Storage disabled).");
    }
}
