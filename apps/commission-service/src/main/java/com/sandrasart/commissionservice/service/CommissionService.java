package com.sandrasart.commissionservice.service;

import com.sandrasart.commissionservice.dto.CommissionReplyRequest;
import com.sandrasart.commissionservice.dto.CommissionRequest;
import com.sandrasart.commissionservice.dto.CommissionStatusRequest;
import com.sandrasart.commissionservice.dto.PagedResponse;
import com.sandrasart.commissionservice.entity.Commission;
import com.sandrasart.commissionservice.entity.CommissionImage;
import com.sandrasart.commissionservice.notification.NotificationPort;
import com.sandrasart.commissionservice.repository.CommissionImageRepository;
import com.sandrasart.commissionservice.repository.CommissionRepository;
import com.sandrasart.commissionservice.storage.BlobStorageService;
import com.sandrasart.commissionservice.storage.ReferenceBlobPaths;
import com.sandrasart.commissionservice.storage.ReferenceImageConstraints;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.Locale;

// Core commission flow: create, uploadToken, image upload, email notify, admin reply/status
@Service
public class CommissionService {

    private final CommissionRepository commissionRepository;
    private final CommissionImageRepository commissionImageRepository;
    // Azure references container when configured, otherwise NoOpBlobStorageService
    private final BlobStorageService blobStorageService;
    // Gmail SMTP adapter for admin alert and customer update emails
    private final NotificationPort notificationPort;

    public CommissionService(
            CommissionRepository commissionRepository,
            CommissionImageRepository commissionImageRepository,
            BlobStorageService blobStorageService,
            NotificationPort notificationPort) {
        this.commissionRepository = commissionRepository;
        this.commissionImageRepository = commissionImageRepository;
        this.blobStorageService = blobStorageService;
        this.notificationPort = notificationPort;
    }

    // Create hop. Saves row, mints uploadToken, emails admin, returns token to client once
    public Commission submit(CommissionRequest req) {
        Commission c = new Commission();
        c.setFirstName(req.getFirstName());
        c.setLastName(req.getLastName());
        c.setEmail(normalizeEmail(req.getEmail()));
        c.setPhone(req.getPhone());
        applyFulfillment(c, req);
        c.setPieceType(req.getPieceType());
        applyDimensions(c, req);
        c.setColorPreferences(req.getColorPreferences());
        c.setStylePreferences(req.getStylePreferences());
        c.setTimeline(req.getTimeline());
        c.setBudgetRange(req.getBudgetRange());
        c.setDescription(req.getDescription());
        // One time secret for anonymous image upload without sequential id guessing
        String uploadToken = UUID.randomUUID().toString().replace("-", "");
        c.setUploadToken(uploadToken);
        Commission saved = commissionRepository.save(c);
        // Email hop to Sandra when a new request lands
        notificationPort.notifyAdminNewCommission(saved);
        Commission response = withImages(saved);
        // Exposed only on create response. Never on admin or customer GETs
        response.setUploadTokenForClient(uploadToken);
        return response;
    }

    // Admin paginated list sorted newest first
    public PagedResponse<Commission> getAll(String status, int page, int size) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by("dateCreated").descending());
        Page<Commission> result;
        if (status != null && !status.isBlank()) {
            result = commissionRepository.findByStatus(status, pageRequest);
        } else {
            result = commissionRepository.findAll(pageRequest);
        }
        List<Commission> items = result.getContent().stream().map(this::withImages).toList();
        return new PagedResponse<>(items, page, size, result.getTotalElements());
    }

    // Admin or customer detail read with reference image URLs loaded
    public Commission getById(Long id) {
        Commission c = commissionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Commission not found"));
        return withImages(c);
    }

    // Admin reply hop. Blocks reply once Accepted or Closed
    public Commission reply(Long id, CommissionReplyRequest req) {
        Commission c = commissionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Commission not found"));
        String current = c.getStatus();
        if ("Accepted".equals(current) || "Closed".equals(current)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Cannot reply to a commission that is already " + current);
        }
        c.setAdminReply(req.getMessage());
        c.setStatus("In Progress");
        c.setDateUpdated(LocalDateTime.now());
        Commission saved = commissionRepository.save(c);
        // Email hop with Sandra message to customer inbox
        notificationPort.notifyCustomerReply(saved);
        return withImages(saved);
    }

    // Admin accept or reject in one step with customer email
    public Commission updateStatus(Long id, CommissionStatusRequest req) {
        Commission c = commissionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Commission not found"));
        String current = c.getStatus();
        if ("Accepted".equals(current) || "Closed".equals(current)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "This commission is already " + current);
        }
        switch (req.getAction()) {
            case "Accept" -> c.setStatus("Accepted");
            case "Reject" -> c.setStatus("Closed");
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Invalid action. Use Accept or Reject");
        }
        c.setAdminReply(req.getMessage());
        c.setDateUpdated(LocalDateTime.now());
        Commission saved = commissionRepository.save(c);
        // Email hop with accept or reject wording to customer
        notificationPort.notifyCustomerStatusUpdate(saved);
        return withImages(saved);
    }

    // Customer JWT history list ordered by date created desc
    public List<Commission> getMyCommissions(String email) {
        return commissionRepository.findByEmailIgnoreCaseOrderByDateCreatedDesc(email)
                .stream().map(this::withImages).collect(java.util.stream.Collectors.toList());
    }

    // Customer detail. 404 when missing or owned by a different email.
    public Commission getMyCommissionById(String email, Long id) {
        Commission c = getById(id);
        if (email == null || email.isBlank()
                || c.getEmail() == null
                || !c.getEmail().equalsIgnoreCase(email.trim())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Commission not found");
        }
        return c;
    }

    // Image upload hop. Raw PNG or JPEG to private references container. No watermark
    // Allowed only while status is New and within 15 minutes of create
    @Transactional
    public Commission uploadImages(Long commissionId, String uploadToken, List<MultipartFile> files) {
        if (files == null || files.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "At least one image is required.");
        }
        if (uploadToken == null || uploadToken.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Upload token is required.");
        }
        Commission c = commissionRepository.findById(commissionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Commission not found"));

        // Token must match value stored at create time
        if (c.getUploadToken() == null || !c.getUploadToken().equals(uploadToken.trim())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Invalid upload token.");
        }

        // Upload closes once admin moves status off New
        if (!"New".equals(c.getStatus())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Reference images can only be uploaded while the request is New.");
        }
        LocalDateTime created = c.getDateCreated() != null ? c.getDateCreated() : LocalDateTime.now();
        // Short window blocks open ended id plus token brute force on old rows
        if (created.isBefore(LocalDateTime.now().minusMinutes(15))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Reference image upload window has expired.");
        }

        long existing = commissionImageRepository.countByCommissionId(commissionId);
        List<MultipartFile> nonEmpty = files.stream()
                .filter(f -> f != null && !f.isEmpty())
                .toList();
        if (nonEmpty.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "At least one image is required.");
        }
        if (existing + nonEmpty.size() > ReferenceImageConstraints.MAX_FILES) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "You can upload up to " + ReferenceImageConstraints.MAX_FILES + " images.");
        }

        int sortOrder = (int) existing;
        List<CommissionImage> savedImages = new ArrayList<>();
        for (MultipartFile file : nonEmpty) {
            // Size type and pixel bounds check before blob upload
            ReferenceImageConstraints.validate(file);
            String blobName = ReferenceBlobPaths.newImagePath(commissionId, file.getOriginalFilename());
            String contentType = normalizeContentType(file);
            String url;
            try {
                // Blob hop into references container. Returns public URL for DB row
                url = blobStorageService.uploadReference(
                        blobName, file.getInputStream(), file.getSize(), contentType);
            } catch (IOException e) {
                throw new UncheckedIOException("Failed to read uploaded image", e);
            }

            CommissionImage image = new CommissionImage();
            image.setCommissionId(commissionId);
            image.setImageUrl(url);
            image.setOriginalFilename(truncateFilename(file.getOriginalFilename()));
            image.setSortOrder(sortOrder++);
            savedImages.add(commissionImageRepository.save(image));
        }

        c.setImages(commissionImageRepository.findByCommissionIdOrderBySortOrderAscIdAsc(commissionId));
        return c;
    }

    // Attaches reference image rows for API responses
    private Commission withImages(Commission c) {
        if (c.getId() != null) {
            c.setImages(commissionImageRepository.findByCommissionIdOrderBySortOrderAscIdAsc(c.getId()));
        }
        return c;
    }

    // Falls back to filename extension when browser omits content type
    private static String normalizeContentType(MultipartFile file) {
        String type = file.getContentType();
        if (type != null && !type.isBlank()) {
            return type.trim().toLowerCase(Locale.ROOT);
        }
        String name = file.getOriginalFilename() == null ? "" : file.getOriginalFilename().toLowerCase(Locale.ROOT);
        if (name.endsWith(".png")) return "image/png";
        return "image/jpeg";
    }

    // DB column max length for original filename
    private static String truncateFilename(String name) {
        if (name == null || name.isBlank()) return null;
        return name.length() <= 255 ? name : name.substring(0, 255);
    }

    // Lowercase trim for consistent customer history lookup
    private static String normalizeEmail(String email) {
        if (email == null) return null;
        String trimmed = email.trim().toLowerCase(Locale.ROOT);
        return trimmed.isEmpty() ? null : trimmed;
    }

    // Pickup needs no address. Dropoff requires address line 1
    private static void applyFulfillment(Commission commission, CommissionRequest request) {
        String method = blankToNull(request.getFulfillmentMethod());
        if (method != null) {
            method = method.trim().toLowerCase(Locale.ROOT);
        }
        commission.setFulfillmentMethod(method);
        if ("dropoff".equals(method)) {
            String line1 = blankToNull(request.getAddressLine1());
            if (line1 == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Address line 1 is required for drop-off");
            }
            commission.setAddressLine1(line1);
            commission.setAddressLine2(blankToNull(request.getAddressLine2()));
        } else {
            commission.setAddressLine1(null);
            commission.setAddressLine2(null);
        }
        commission.setFulfillmentNotes(blankToNull(request.getFulfillmentNotes()));
        // Legacy city and province columns stay null on new submissions
        commission.setCity(null);
        commission.setProvince(null);
    }

    // Builds shape fields and human readable dimensions string for admin emails
    private static void applyDimensions(Commission commission, CommissionRequest request) {
        String shape = blankToNull(request.getShape());
        String width = blankToNull(request.getWidth());
        String height = blankToNull(request.getHeight());
        String diameter = blankToNull(request.getDiameter());
        String dimUnit = blankToNull(request.getDimUnit());

        if (shape == null && (width != null || height != null)) {
            shape = "rectangle";
        }
        if (shape == null && diameter != null) {
            shape = "circle";
        }
        if (dimUnit == null && (width != null || height != null || diameter != null)) {
            dimUnit = "in";
        }

        if ("circle".equalsIgnoreCase(shape)) {
            width = null;
            height = null;
        } else if ("rectangle".equalsIgnoreCase(shape)) {
            diameter = null;
        }

        commission.setShape(shape);
        commission.setWidth(width);
        commission.setHeight(height);
        commission.setDiameter(diameter);
        commission.setDimUnit(dimUnit);
        String display = formatDimensionsDisplay(shape, width, height, diameter, dimUnit);
        if (display == null) {
            display = blankToNull(request.getDimensions());
        }
        commission.setDimensions(display);
    }

    // Shared display string with frontend formatDimensionsDisplay helper
    static String formatDimensionsDisplay(
            String shape, String width, String height, String diameter, String dimUnit) {
        String unitSuffix = dimUnit == null || dimUnit.isBlank() ? "" : " " + dimUnit.trim();
        if ("circle".equalsIgnoreCase(shape)) {
            if (diameter == null || diameter.isBlank()) return null;
            String dims = ("Ø " + diameter.trim() + unitSuffix).trim();
            return dims.length() <= 100 ? dims : dims.substring(0, 100);
        }
        String w = width == null ? "" : width.trim();
        String h = height == null ? "" : height.trim();
        if (w.isEmpty() && h.isEmpty()) return null;
        String dims;
        if (!w.isEmpty() && !h.isEmpty()) {
            dims = (w + " × " + h + unitSuffix).trim();
        } else {
            dims = ((w.isEmpty() ? h : w) + unitSuffix).trim();
        }
        return dims.length() <= 100 ? dims : dims.substring(0, 100);
    }

    private static String blankToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
