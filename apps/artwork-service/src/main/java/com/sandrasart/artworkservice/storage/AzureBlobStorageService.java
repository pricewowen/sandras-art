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
// Upload returns a public URL stored on artwork_images. Delete parses that URL back to a blob.
@Service
@ConditionalOnExpression(
        "'${azure.storage.enabled:false}'.equals('true') && T(org.springframework.util.StringUtils).hasText('${azure.storage.account-key:}')"
)
public class AzureBlobStorageService implements BlobStorageService {

    // Account-level client used when delete needs any container by name.
    private final BlobServiceClient serviceClient;
    // Catalog images land in the artworks container.
    private final BlobContainerClient artworksContainer;

    // Builds shared-key credentials, then the service client, then the artworks container handle.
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

    // Upload hop. Watermarked stream in, public blob URL out for artwork_images row.
    @Override
    public String upload(String blobName, InputStream data, long length, String contentType) {
        BlobClient blobClient = artworksContainer.getBlobClient(blobName);
        // Overwrite true so retries after a partial failure can reuse the same key.
        blobClient.upload(data, length, true);
        if (StringUtils.hasText(contentType)) {
            // Content type helps browsers render JPEG gallery images correctly.
            BlobHttpHeaders headers = new BlobHttpHeaders().setContentType(contentType);
            blobClient.setHttpHeaders(headers);
        }
        // URL stored in DB and served to catalog clients.
        return blobClient.getBlobUrl();
    }

    // Delete hop after DB commit when gallery rows or artwork are removed.
    @Override
    public void delete(String blobUrl) {
        ParsedBlob parsed = parseBlobUrl(blobUrl);
        if (parsed == null) return;
        serviceClient.getBlobContainerClient(parsed.container()).getBlobClient(parsed.blobName()).deleteIfExists();
    }

    // Maps stored URL back to container and blob path for delete.
    static ParsedBlob parseBlobUrl(String blobUrl) {
        if (blobUrl == null || blobUrl.isBlank()) return null;

        String container = AzureBlobContainers.ARTWORKS;
        String raw;
        String artworksMarker = "/" + AzureBlobContainers.ARTWORKS + "/";
        int artworksIdx = blobUrl.indexOf(artworksMarker);
        if (artworksIdx >= 0) {
            // Preferred form includes /artworks/ then the relative blob path.
            raw = blobUrl.substring(artworksIdx + artworksMarker.length());
        } else {
            // Legacy URLs may only contain the blob file name.
            raw = blobUrl.substring(blobUrl.lastIndexOf('/') + 1);
        }

        // Strip SAS or query string if present on an older stored URL.
        int query = raw.indexOf('?');
        if (query >= 0) raw = raw.substring(0, query);
        String blobName = URLDecoder.decode(raw, StandardCharsets.UTF_8);
        if (blobName.isBlank()) return null;
        return new ParsedBlob(container, blobName);
    }

    // Parsed URL parts used when deleting blobs by stored public URL.
    record ParsedBlob(String container, String blobName) {}
}
