package com.sandrasart.artworkservice.storage;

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
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;

@Service
@ConditionalOnExpression(
        "'${azure.storage.enabled:false}'.equals('true') && T(org.springframework.util.StringUtils).hasText('${azure.storage.account-key:}')"
)
public class AzureBlobStorageService implements BlobStorageService {

    private final BlobContainerClient containerClient;
    private final String containerName;

    public AzureBlobStorageService(
            @Value("${azure.storage.account-name}") String accountName,
            @Value("${azure.storage.account-key}") String accountKey,
            @Value("${azure.storage.container-name}") String containerName) {
        this.containerName = containerName;
        String endpoint = "https://" + accountName + ".blob.core.windows.net";
        var credential = new StorageSharedKeyCredential(accountName, accountKey);
        BlobServiceClient client = new BlobServiceClientBuilder()
                .endpoint(endpoint)
                .credential(credential)
                .buildClient();
        this.containerClient = client.getBlobContainerClient(containerName);
    }

    @Override
    public String upload(String blobName, InputStream data, long length, String contentType) {
        BlobClient blobClient = containerClient.getBlobClient(blobName);
        blobClient.upload(data, length, true);
        if (StringUtils.hasText(contentType)) {
            BlobHttpHeaders headers = new BlobHttpHeaders().setContentType(contentType);
            blobClient.setHttpHeaders(headers);
        }
        return blobClient.getBlobUrl();
    }

    @Override
    public void delete(String blobUrl) {
        String blobName = blobNameFromUrl(blobUrl);
        if (blobName == null || blobName.isBlank()) return;
        containerClient.getBlobClient(blobName).deleteIfExists();
    }

    private String blobNameFromUrl(String blobUrl) {
        if (blobUrl == null || blobUrl.isBlank()) return null;
        String marker = "/" + containerName + "/";
        int idx = blobUrl.indexOf(marker);
        String raw;
        if (idx >= 0) {
            raw = blobUrl.substring(idx + marker.length());
        } else {
            raw = blobUrl.substring(blobUrl.lastIndexOf('/') + 1);
        }
        int query = raw.indexOf('?');
        if (query >= 0) raw = raw.substring(0, query);
        return URLDecoder.decode(raw, StandardCharsets.UTF_8);
    }
}
