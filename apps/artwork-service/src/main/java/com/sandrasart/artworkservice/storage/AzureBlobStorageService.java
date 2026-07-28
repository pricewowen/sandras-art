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
// Upload returns a public Blob URL stored on artwork_images. Do not use a CDN hostname.
// Wired only when ConditionalOnExpression passes. Otherwise NoOpBlobStorageService is used.
@Service
@ConditionalOnExpression(
        "'${azure.storage.enabled:false}'.equals('true') && T(org.springframework.util.StringUtils).hasText('${azure.storage.account-key:}')"
)
public class AzureBlobStorageService implements BlobStorageService {

    // Shared client for parse-and-delete when soft-delete removes orphaned images.
    private final BlobServiceClient serviceClient;
    // Pre-built client for the artworks container used by every upload call.
    private final BlobContainerClient artworksContainer;

    // Account name and key from env. Builds the standard blob.core.windows.net endpoint, not a CDN host.
    public AzureBlobStorageService(
            @Value("${azure.storage.account-name}") String accountName,
            @Value("${azure.storage.account-key}") String accountKey) {
        String endpoint = "https://" + accountName + ".blob.core.windows.net";
        var credential = new StorageSharedKeyCredential(accountName, accountKey);
        this.serviceClient = new BlobServiceClientBuilder()
                .endpoint(endpoint)
                .credential(credential)
                .buildClient();
        // Container must already exist. App does not create it at startup.
        this.artworksContainer = serviceClient.getBlobContainerClient(AzureBlobContainers.ARTWORKS);
    }

    // Overwrites the same blob name on re-upload. Returns the public Blob URL for artwork_images.
    // Called from ArtworkService.saveUploadedImage after the watermark pipeline.
    @Override
    public String upload(String blobName, InputStream data, long length, String contentType) {
        BlobClient blobClient = artworksContainer.getBlobClient(blobName);
        // true overwrites when admin replaces an image at the same path.
        blobClient.upload(data, length, true);
        if (StringUtils.hasText(contentType)) {
            // Helps browsers render JPEG catalog images correctly.
            BlobHttpHeaders headers = new BlobHttpHeaders().setContentType(contentType);
            blobClient.setHttpHeaders(headers);
        }
        // URL goes into artwork_images.image_url and then into catalog JSON.
        return blobClient.getBlobUrl();
    }

    // Parses the stored URL then deletes the blob if the path resolves.
    // Soft-delete schedules this after the DB transaction commits.
    @Override
    public void delete(String blobUrl) {
        ParsedBlob parsed = parseBlobUrl(blobUrl);
        if (parsed == null) return;
        serviceClient.getBlobContainerClient(parsed.container()).getBlobClient(parsed.blobName()).deleteIfExists();
    }

    // Maps a stored Blob URL back to container and blob path for delete.
    static ParsedBlob parseBlobUrl(String blobUrl) {
        if (blobUrl == null || blobUrl.isBlank()) return null;

        String container = AzureBlobContainers.ARTWORKS;
        String raw;
        String artworksMarker = "/" + AzureBlobContainers.ARTWORKS + "/";
        int artworksIdx = blobUrl.indexOf(artworksMarker);
        if (artworksIdx >= 0) {
            raw = blobUrl.substring(artworksIdx + artworksMarker.length());
        } else {
            // Legacy rows may store only the final path segment without the container prefix.
            raw = blobUrl.substring(blobUrl.lastIndexOf('/') + 1);
        }

        int query = raw.indexOf('?');
        if (query >= 0) raw = raw.substring(0, query);
        String blobName = URLDecoder.decode(raw, StandardCharsets.UTF_8);
        if (blobName.isBlank()) return null;
        return new ParsedBlob(container, blobName);
    }

    // Container name plus blob key needed to call deleteIfExists.
    record ParsedBlob(String container, String blobName) {}
}
