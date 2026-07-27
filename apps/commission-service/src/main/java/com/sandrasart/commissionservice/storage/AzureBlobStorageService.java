package com.sandrasart.commissionservice.storage;

import com.azure.storage.blob.BlobClient;
import com.azure.storage.blob.BlobContainerClient;
import com.azure.storage.blob.BlobServiceClient;
import com.azure.storage.blob.BlobServiceClientBuilder;
import com.azure.storage.blob.models.BlobHttpHeaders;
import com.azure.storage.common.StorageSharedKeyCredential;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.io.InputStream;

// Azure blob hop for reference photos when azure.storage.enabled and key are set.
// Returns direct Blob URLs. Do not use CDN.
@Service
@ConditionalOnExpression(
        "'${azure.storage.enabled:false}'.equals('true') && T(org.springframework.util.StringUtils).hasText('${azure.storage.account-key:}')"
)
public class AzureBlobStorageService implements BlobStorageService {

    private final BlobContainerClient referencesContainer;

    // Account name and key from env. Uses blob.core.windows.net directly, not a CDN hostname.
    public AzureBlobStorageService(
            @Value("${azure.storage.account-name}") String accountName,
            @Value("${azure.storage.account-key}") String accountKey) {
        String endpoint = "https://" + accountName + ".blob.core.windows.net";
        var credential = new StorageSharedKeyCredential(accountName, accountKey);
        BlobServiceClient serviceClient = new BlobServiceClientBuilder()
                .endpoint(endpoint)
                .credential(credential)
                .buildClient();
        this.referencesContainer = serviceClient.getBlobContainerClient(AzureBlobContainers.REFERENCES);
    }

    // Overwrites same blob name on re-upload. Returns direct Blob URL for commission reference rows.
    @Override
    public String uploadReference(String blobName, InputStream data, long length, String contentType) {
        BlobClient blobClient = referencesContainer.getBlobClient(blobName);
        // true overwrites when a guest re-submits a file at the same generated path.
        blobClient.upload(data, length, true);
        if (StringUtils.hasText(contentType)) {
            blobClient.setHttpHeaders(new BlobHttpHeaders().setContentType(contentType));
        }
        return blobClient.getBlobUrl();
    }
}
