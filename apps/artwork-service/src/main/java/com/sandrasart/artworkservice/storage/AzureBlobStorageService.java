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

// Azure blob hop after watermark. Active when azure.storage.enabled and account-key are set.
@Service
@ConditionalOnExpression(
        "'${azure.storage.enabled:false}'.equals('true') && T(org.springframework.util.StringUtils).hasText('${azure.storage.account-key:}')"
)
public class AzureBlobStorageService implements BlobStorageService {

    private final BlobServiceClient serviceClient;
    // Catalog images land in the artworks container
    private final BlobContainerClient artworksContainer;

    public AzureBlobStorageService(
            @Value("${azure.storage.account-name}") String accountName,
            @Value("${azure.storage.account-key}") String accountKey) {
        String endpoint = "https://" + accountName + ".blob.core.windows.net";
        var credential = new StorageSharedKeyCredential(accountName, accountKey);
        this.serviceClient = new BlobServiceClientBuilder()
                .endpoint(endpoint)
                .credential(credential)
                .buildClient();
        this.artworksContainer = serviceClient.getBlobContainerClient(AzureBlobContainers.ARTWORKS);
    }

    // Upload hop. Watermarked stream in, public blob URL out for artwork_images row
    @Override
    public String upload(String blobName, InputStream data, long length, String contentType) {
        BlobClient blobClient = artworksContainer.getBlobClient(blobName);
        blobClient.upload(data, length, true);
        if (StringUtils.hasText(contentType)) {
            BlobHttpHeaders headers = new BlobHttpHeaders().setContentType(contentType);
            blobClient.setHttpHeaders(headers);
        }
        // URL stored in DB and served to catalog clients
        return blobClient.getBlobUrl();
    }

    // Delete hop after DB commit when gallery rows or artwork are removed
    @Override
    public void delete(String blobUrl) {
        ParsedBlob parsed = parseBlobUrl(blobUrl);
        if (parsed == null) return;
        serviceClient.getBlobContainerClient(parsed.container()).getBlobClient(parsed.blobName()).deleteIfExists();
    }

    // Maps stored URL back to container and blob path for delete
    static ParsedBlob parseBlobUrl(String blobUrl) {
        if (blobUrl == null || blobUrl.isBlank()) return null;

        String container = AzureBlobContainers.ARTWORKS;
        String raw;
        String artworksMarker = "/" + AzureBlobContainers.ARTWORKS + "/";
        String referencesMarker = "/" + AzureBlobContainers.REFERENCES + "/";
        int artworksIdx = blobUrl.indexOf(artworksMarker);
        int referencesIdx = blobUrl.indexOf(referencesMarker);
        if (referencesIdx >= 0) {
            container = AzureBlobContainers.REFERENCES;
            raw = blobUrl.substring(referencesIdx + referencesMarker.length());
        } else if (artworksIdx >= 0) {
            raw = blobUrl.substring(artworksIdx + artworksMarker.length());
        } else {
            // Legacy URLs may only contain the blob file name
            raw = blobUrl.substring(blobUrl.lastIndexOf('/') + 1);
        }

        int query = raw.indexOf('?');
        if (query >= 0) raw = raw.substring(0, query);
        String blobName = URLDecoder.decode(raw, StandardCharsets.UTF_8);
        if (blobName.isBlank()) return null;
        return new ParsedBlob(container, blobName);
    }

    // Parsed URL parts used when deleting blobs by stored public URL
    record ParsedBlob(String container, String blobName) {}
}
