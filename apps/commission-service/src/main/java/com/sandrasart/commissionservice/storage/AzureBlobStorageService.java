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
@Service
@ConditionalOnExpression(
        "'${azure.storage.enabled:false}'.equals('true') && T(org.springframework.util.StringUtils).hasText('${azure.storage.account-key:}')"
)
public class AzureBlobStorageService implements BlobStorageService {

    // Private references container for commission upload flow.
    private final BlobContainerClient referencesContainer;

    // Builds the shared-key client once and pins the references container.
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

    // Raw multipart stream in. Public blob URL out for commission_images row.
    @Override
    public String uploadReference(String blobName, InputStream data, long length, String contentType) {
        BlobClient blobClient = referencesContainer.getBlobClient(blobName);
        // Overwrite true so retries with the same key do not fail.
        blobClient.upload(data, length, true);
        if (StringUtils.hasText(contentType)) {
            blobClient.setHttpHeaders(new BlobHttpHeaders().setContentType(contentType));
        }
        return blobClient.getBlobUrl();
    }
}
