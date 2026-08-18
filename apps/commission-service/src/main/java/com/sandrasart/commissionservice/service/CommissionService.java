package com.sandrasart.commissionservice.service;

import com.sandrasart.commissionservice.dto.CommissionOfferRequest;
import com.sandrasart.commissionservice.dto.CommissionRequest;
import com.sandrasart.commissionservice.dto.CommissionStatusRequest;
import com.sandrasart.commissionservice.dto.PagedResponse;
import com.sandrasart.commissionservice.entity.Commission;
import com.sandrasart.commissionservice.entity.CommissionImage;
import com.sandrasart.commissionservice.notification.NotificationPort;
import com.sandrasart.commissionservice.payment.CheckoutResult;
import com.sandrasart.commissionservice.payment.PaymentPort;
import com.sandrasart.commissionservice.payment.PaymentRequest;
import com.sandrasart.commissionservice.repository.CommissionImageRepository;
import com.sandrasart.commissionservice.repository.CommissionRepository;
import com.sandrasart.commissionservice.storage.BlobStorageService;
import com.sandrasart.commissionservice.storage.ReferenceBlobPaths;
import com.sandrasart.commissionservice.storage.ReferenceImageConstraints;
import com.sandrasart.common.PublicRefCodes;
import com.sandrasart.security.SecurityRoles;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

// Core commission flow: create, offer, decline, reopen, claim, checkout, image upload, email notify.
@Service
public class CommissionService {

    // Guest track and pay link lifetime from last mint (create or offer resend).
    private static final int ACCESS_TOKEN_DAYS = 30;
    // Cap for "Needed by YYYY-MM-DD" timelines (matches frontend date input max).
    private static final int TIMELINE_MAX_YEARS_AHEAD = 5;
    private static final Pattern NEEDED_BY_DATE =
            Pattern.compile("(?i)^Needed by\\s+(\\d{4}-\\d{2}-\\d{2})\\s*$");

    private final CommissionRepository commissionRepository;
    private final CommissionImageRepository commissionImageRepository;
    // Azure references container when configured, otherwise NoOpBlobStorageService.
    private final BlobStorageService blobStorageService;
    // Gmail SMTP adapter for admin alert and customer update emails.
    private final NotificationPort notificationPort;
    // StripePaymentAdapter or LoggingPaymentAdapter from PaymentConfig.
    private final PaymentPort paymentPort;
    // When true, blank checkoutUrl from stub may mark paid for local demos.
    private final boolean allowPaymentStub;

    public CommissionService(
            CommissionRepository commissionRepository,
            CommissionImageRepository commissionImageRepository,
            BlobStorageService blobStorageService,
            NotificationPort notificationPort,
            PaymentPort paymentPort,
            @Value("${app.payments.allow-stub:false}") boolean allowPaymentStub) {
        this.commissionRepository = commissionRepository;
        this.commissionImageRepository = commissionImageRepository;
        this.blobStorageService = blobStorageService;
        this.notificationPort = notificationPort;
        this.paymentPort = paymentPort;
        this.allowPaymentStub = allowPaymentStub;
    }

    // Create hop. Saves row, mints uploadToken and accessToken, emails admin and customer.
    // Returns uploadToken to the client once for the image step.
    public Commission submit(CommissionRequest req) {
        validateTimeline(req.getTimeline());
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
        // Customer-facing request number for URLs and labels.
        c.setPublicCode(PublicRefCodes.nextRequestCode(
                commissionRepository::existsByPublicCodeIgnoreCase));
        // One time secret for anonymous image upload without sequential id guessing.
        String uploadToken = UUID.randomUUID().toString().replace("-", "");
        c.setUploadToken(uploadToken);
        // Guest track link used in the submit confirmation email.
        mintAccessToken(c);
        Commission saved = commissionRepository.save(c);
        // Email hop to Sandra when a new request lands.
        notificationPort.notifyAdminNewCommission(saved);
        // Email hop to customer with guest track link.
        notificationPort.notifyCustomerSubmitted(saved);
        Commission response = withImages(saved);
        // Exposed only on create response. Never on admin or customer GETs.
        response.setUploadTokenForClient(uploadToken);
        return response;
    }

    // Internal hop from auth confirm-email-change. Reassigns ownership email on matching rows.
    // Idempotent when old and new already match or no rows exist (returns 0).
    @Transactional
    public int reassignEmail(String oldEmail, String newEmail) {
        String from = normalizeEmail(oldEmail);
        String to = normalizeEmail(newEmail);
        if (from == null || to == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "oldEmail and newEmail are required");
        }
        if (from.equals(to)) {
            return 0;
        }
        List<Commission> rows = commissionRepository.findByEmailIgnoreCaseOrderByDateCreatedDesc(from);
        for (Commission commission : rows) {
            commission.setEmail(to);
        }
        if (!rows.isEmpty()) {
            commissionRepository.saveAll(rows);
        }
        return rows.size();
    }

    // Admin paginated list sorted newest first.
    // SUPER_ADMIN: full inbox.
    // ADMIN: unassigned rows + rows claimed by the caller (paging totals stay correct).
    public PagedResponse<Commission> getAll(String status, int page, int size, Authentication authentication) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by("dateCreated").descending());
        Page<Commission> result;
        boolean scoped = !SecurityRoles.isSuperAdmin(authentication);
        String assignee = scoped ? callerEmail(authentication) : null;
        if (scoped) {
            if (status != null && !status.isBlank()) {
                result = commissionRepository.findAdminInboxByStatus(assignee, status, pageRequest);
            } else {
                result = commissionRepository.findAdminInbox(assignee, pageRequest);
            }
        } else if (status != null && !status.isBlank()) {
            result = commissionRepository.findByStatus(status, pageRequest);
        } else {
            result = commissionRepository.findAll(pageRequest);
        }
        List<Commission> items = result.getContent().stream().map(this::withImages).toList();
        return new PagedResponse<>(items, page, size, result.getTotalElements());
    }

    // Admin or internal detail read with reference image URLs loaded.
    public Commission getById(Long id) {
        Commission c = commissionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Commission not found"));
        return withImages(c);
    }

    // Resolve SR… public code or legacy numeric id for URL path segments.
    public Commission resolve(String key) {
        if (key == null || key.isBlank()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Commission not found");
        }
        String trimmed = key.trim();
        if (PublicRefCodes.looksLikeRequestCode(trimmed)) {
            Commission c = commissionRepository
                    .findByPublicCodeIgnoreCase(PublicRefCodes.normalize(trimmed))
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Commission not found"));
            return withImages(c);
        }
        try {
            return getById(Long.parseLong(trimmed));
        } catch (NumberFormatException ex) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Commission not found");
        }
    }

    // Admin desk detail / AI summary read.
    // SUPER_ADMIN: any row.
    // ADMIN: unassigned rows are visible, claimed rows require assignee match.
    public Commission resolveForAdminView(String key, Authentication authentication) {
        Commission c = resolve(key);
        requireViewAccess(c, authentication);
        return c;
    }

    // Offer hop. Admin sends exact CAD offer. Status becomes Awaiting Payment.
    // Claim hop runs first when the request is still unassigned.
    @Transactional
    public Commission sendOffer(String key, CommissionOfferRequest req, Authentication authentication) {
        Commission c = resolve(key);
        String current = c.getStatus();
        // Re-offer is allowed while unpaid so admin can revise amount or message.
        if (!"New".equals(current) && !"Awaiting Payment".equals(current)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Offers can only be sent while the request is New or Awaiting Payment");
        }
        if (c.getPaidAt() != null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "This commission is already paid");
        }
        // Claim hop. Unassigned becomes claimed, or assigned admin must match caller.
        claimOrRequireAssignee(c, authentication, req.getAdminFirstName(), req.getAdminLastName());
        BigDecimal amount = req.getAmount().setScale(2, RoundingMode.HALF_UP);
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Offer amount must be greater than zero");
        }
        c.setOfferAmount(amount);
        c.setAdminReply(req.getMessage().trim());
        c.setOfferSentAt(LocalDateTime.now());
        c.setStatus("Awaiting Payment");
        c.setDateUpdated(LocalDateTime.now());
        // Rotate guest link when offer is resent so unpaid links stay valid for the new offer window.
        mintAccessToken(c);
        Commission saved = commissionRepository.save(c);
        // Email hop. Offer amount and guest pay URL go to the customer.
        notificationPort.notifyCustomerOffer(saved);
        return withImages(saved);
    }

    // Decline hop only. Accept was replaced by sendOffer plus customer payment.
    // Claim hop runs first when the request is still unassigned.
    @Transactional
    public Commission updateStatus(String key, CommissionStatusRequest req, Authentication authentication) {
        Commission c = resolve(key);
        String current = c.getStatus();
        if ("Closed".equals(current) || "In Progress".equals(current)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "This commission is already " + current);
        }
        if (!"Reject".equals(req.getAction())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Invalid action. Use Reject to close, or send an offer to continue");
        }
        // Claim hop before closing so studio contact can appear in the decline email.
        claimOrRequireAssignee(c, authentication, req.getAdminFirstName(), req.getAdminLastName());
        c.setStatus("Closed");
        c.setAdminReply(req.getMessage());
        c.setDateUpdated(LocalDateTime.now());
        Commission saved = commissionRepository.save(c);
        // Email hop. Decline message goes to the customer.
        notificationPort.notifyCustomerStatusUpdate(saved);
        return withImages(saved);
    }

    // Reopen hop. Closed returns to New, or Awaiting Payment when an unpaid offer remains.
    // Paid In Progress stays locked. No email and no guest token remint.
    @Transactional
    public Commission reopen(String key, Authentication authentication, String adminFirstName, String adminLastName) {
        Commission c = resolve(key);
        String current = c.getStatus();
        if (c.getPaidAt() != null || "In Progress".equals(current)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Paid commissions cannot be reopened");
        }
        if (!"Closed".equals(current)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Only a Closed request can be reopened");
        }
        claimOrRequireAssignee(c, authentication, adminFirstName, adminLastName);
        if (c.getOfferAmount() != null && c.getOfferAmount().compareTo(BigDecimal.ZERO) > 0) {
            c.setStatus("Awaiting Payment");
        } else {
            c.setStatus("New");
        }
        c.setDateUpdated(LocalDateTime.now());
        return withImages(commissionRepository.save(c));
    }

    // Clears staff claim. Assignee or SUPER_ADMIN only.
    @Transactional
    public Commission unassign(String key, Authentication authentication) {
        Commission c = resolve(key);
        String assigned = c.getAssignedAdminEmail();
        if (assigned == null || assigned.isBlank()) {
            // Already free. No write needed beyond image attach.
            return withImages(c);
        }
        String caller = callerEmail(authentication);
        if (!assigned.equalsIgnoreCase(caller) && !SecurityRoles.isSuperAdmin(authentication)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Only the assigned admin or a super admin can unassign this request");
        }
        clearAssignee(c);
        c.setDateUpdated(LocalDateTime.now());
        return withImages(commissionRepository.save(c));
    }

    // Claim hop. Unassigned becomes claimed with display names, or caller must already own it.
    private void claimOrRequireAssignee(
            Commission c,
            Authentication authentication,
            String adminFirstName,
            String adminLastName) {
        String caller = callerEmail(authentication);
        String assigned = c.getAssignedAdminEmail();
        if (assigned != null && !assigned.isBlank()) {
            // Locked to another admin. Caller must unassign first.
            if (!assigned.equalsIgnoreCase(caller)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                        assignedForbiddenMessage(c.getAssignedAdminFirstName(),
                                c.getAssignedAdminLastName()));
            }
            return;
        }
        // First claim needs display names for customer emails.
        String first = blankToNull(adminFirstName);
        String last = blankToNull(adminLastName);
        if (first == null || last == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Admin first and last name are required to claim this request");
        }
        c.setAssignedAdminEmail(caller);
        c.setAssignedAdminFirstName(first);
        c.setAssignedAdminLastName(last);
        c.setAssignedAt(LocalDateTime.now());
    }

    // View hop. SUPER_ADMIN sees all.
    // ADMIN can open unassigned rows, but for claimed rows must match the assignee.
    private void requireViewAccess(Commission c, Authentication authentication) {
        if (SecurityRoles.isSuperAdmin(authentication)) {
            return;
        }
        String assigned = c.getAssignedAdminEmail();
        // Unassigned rows are visible to every admin.
        if (assigned == null || assigned.isBlank()) {
            return;
        }
        String caller = callerEmail(authentication);
        if (!assigned.equalsIgnoreCase(caller)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    assignedForbiddenMessage(c.getAssignedAdminFirstName(),
                            c.getAssignedAdminLastName()));
        }
    }

    // Nulls all claim fields so another admin can take the request.
    private static void clearAssignee(Commission c) {
        c.setAssignedAdminEmail(null);
        c.setAssignedAdminFirstName(null);
        c.setAssignedAdminLastName(null);
        c.setAssignedAt(null);
    }

    // JWT subject is the admin email used for claim ownership checks.
    private static String callerEmail(Authentication authentication) {
        if (authentication == null || authentication.getName() == null || authentication.getName().isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unauthorized");
        }
        return authentication.getName().trim();
    }

    // Friendly 403 when another admin already claimed the request.
    private static String assignedForbiddenMessage(String firstName, String lastName) {
        String name = ((firstName == null ? "" : firstName.trim()) + " "
                + (lastName == null ? "" : lastName.trim())).trim();
        if (name.isEmpty()) {
            return "Assigned to another admin. Unassign or ask them to release it.";
        }
        return "Assigned to " + name + ". Unassign or ask them to release it.";
    }

    // Customer JWT checkout hop. Pays full offer. Stripe returns checkoutUrl.
    // Stub path may mark paid immediately when allowPaymentStub is true.
    @Transactional
    public CheckoutResult checkout(String email, String key) {
        Commission c = getMyCommissionByKey(email, key);
        return checkoutCommission(c);
    }

    // Guest checkout hop via email access token. Same payment rules as JWT checkout.
    @Transactional
    public CheckoutResult checkoutByAccessToken(String accessToken) {
        Commission c = resolveByAccessToken(accessToken);
        return checkoutCommission(c);
    }

    // Guest track and pay page load. Uniform 404 for missing or expired tokens.
    public Commission getByAccessToken(String accessToken) {
        return withImages(resolveByAccessToken(accessToken));
    }

    // Shared checkout used by JWT /checkout and guest /guest/{token}/checkout.
    // Charges the full offerAmount in CAD. There is no deposit split.
    private CheckoutResult checkoutCommission(Commission c) {
        if (!"Awaiting Payment".equals(c.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "This commission is not awaiting payment");
        }
        if (c.getOfferAmount() == null || c.getOfferAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "No offer amount is set for this commission");
        }
        if (c.getPaidAt() != null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "This commission is already paid");
        }

        String piece = c.getPieceType() != null ? c.getPieceType().trim() : "Commission";
        // Line item title shown on Stripe Checkout. Public code helps the buyer match the email.
        String description = "Commission " + (c.getPublicCode() != null ? c.getPublicCode() : c.getId())
                + " — " + piece;

        // referenceId becomes commissionId metadata for CommissionStripeWebhookController.
        PaymentRequest payment = new PaymentRequest(
                String.valueOf(c.getId()),
                c.getPublicCode(),
                c.getOfferAmount(),
                description,
                c.getEmail());
        payment.setFirstName(c.getFirstName());
        payment.setLastName(c.getLastName());

        // Payment hop. StripePaymentAdapter creates a session. Stub logs and returns a blank URL.
        CheckoutResult result = paymentPort.initiateCheckout(payment);
        if (!result.isSuccess()) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY,
                    result.getMessage() != null ? result.getMessage() : "Checkout failed");
        }

        // Stub path has no webhook. Only mark paid when APP_PAYMENTS_ALLOW_STUB is true for local demos.
        if (result.getCheckoutUrl() == null || result.getCheckoutUrl().isBlank()) {
            if (!allowPaymentStub) {
                throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                        "Online checkout is not configured.");
            }
            // Local stub marks In Progress immediately. Production always waits for the Stripe webhook.
            markPaid(c, "stub-" + UUID.randomUUID().toString().replace("-", ""));
        }
        // Hosted checkoutUrl goes back to the client. Paid status comes from the webhook later.
        return result;
    }

    // Stripe webhook hop entry. Idempotent when already In Progress and paid.
    @Transactional
    public Commission markPaidFromWebhook(Long commissionId, String sessionId) {
        Commission c = commissionRepository.findById(commissionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Commission not found"));
        return markPaid(c, sessionId);
    }

    // Marks In Progress, stores session id, then emails the customer.
    private Commission markPaid(Commission c, String sessionId) {
        if ("In Progress".equals(c.getStatus()) && c.getPaidAt() != null) {
            // Idempotent return for Stripe retries.
            return withImages(c);
        }
        if (!"Awaiting Payment".equals(c.getStatus()) && !"In Progress".equals(c.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Commission cannot be marked paid from status " + c.getStatus());
        }
        c.setStatus("In Progress");
        c.setPaidAt(LocalDateTime.now());
        if (sessionId != null && !sessionId.isBlank()) {
            c.setStripeCheckoutSessionId(sessionId.trim());
        }
        c.setDateUpdated(LocalDateTime.now());
        Commission saved = commissionRepository.save(c);
        // Email hop. Paid confirmation goes to the customer.
        notificationPort.notifyCustomerPaid(saved);
        return withImages(saved);
    }

    // Customer JWT history list ordered by date created desc.
    public List<Commission> getMyCommissions(String email) {
        return commissionRepository.findByEmailIgnoreCaseOrderByDateCreatedDesc(email)
                .stream().map(this::withImages).collect(java.util.stream.Collectors.toList());
    }

    // Customer detail. 404 when missing or owned by a different email.
    public Commission getMyCommissionByKey(String email, String key) {
        Commission c = resolve(key);
        if (email == null || email.isBlank()
                || c.getEmail() == null
                || !c.getEmail().equalsIgnoreCase(email.trim())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Commission not found");
        }
        return c;
    }

    // Resolve guest access token. Do not distinguish missing vs expired (anti-enumeration).
    private Commission resolveByAccessToken(String accessToken) {
        if (accessToken == null || accessToken.isBlank()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Commission not found");
        }
        Commission c = commissionRepository.findByAccessToken(accessToken.trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Commission not found"));
        LocalDateTime expires = c.getAccessTokenExpiresAt();
        if (expires == null || expires.isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Commission not found");
        }
        return c;
    }

    // 128-bit hex token bound to this commission for email links.
    private static void mintAccessToken(Commission c) {
        c.setAccessToken(UUID.randomUUID().toString().replace("-", ""));
        c.setAccessTokenExpiresAt(LocalDateTime.now().plusDays(ACCESS_TOKEN_DAYS));
    }

    // Image upload hop. Raw PNG or JPEG to private references container. No watermark.
    // Allowed only while status is New and within 15 minutes of create.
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

        // Token must match value stored at create time.
        if (c.getUploadToken() == null || !c.getUploadToken().equals(uploadToken.trim())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Invalid upload token.");
        }

        // Upload closes once admin moves status off New.
        if (!"New".equals(c.getStatus())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Reference images can only be uploaded while the request is New.");
        }
        LocalDateTime created = c.getDateCreated() != null ? c.getDateCreated() : LocalDateTime.now();
        // Short window blocks open ended id plus token brute force on old rows.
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
        for (MultipartFile file : nonEmpty) {
            // Magic sniff plus ImageIO. Returned type sets Azure Content-Type and blob suffix.
            ReferenceImageConstraints.DetectedImageType detected =
                    ReferenceImageConstraints.validate(file);
            String blobName = ReferenceBlobPaths.newImagePath(commissionId, detected.extension());
            String url;
            try {
                // Blob hop into references container. Returns public URL for DB row.
                url = blobStorageService.uploadReference(
                        blobName, file.getInputStream(), file.getSize(), detected.contentType());
            } catch (IOException e) {
                throw new UncheckedIOException("Failed to read uploaded image", e);
            }

            CommissionImage image = new CommissionImage();
            image.setCommissionId(commissionId);
            image.setImageUrl(url);
            image.setOriginalFilename(truncateFilename(file.getOriginalFilename()));
            image.setSortOrder(sortOrder++);
            commissionImageRepository.save(image);
        }

        c.setImages(commissionImageRepository.findByCommissionIdOrderBySortOrderAscIdAsc(commissionId));
        return c;
    }

    // Attaches reference image rows for API responses.
    private Commission withImages(Commission c) {
        if (c.getId() != null) {
            c.setImages(commissionImageRepository.findByCommissionIdOrderBySortOrderAscIdAsc(c.getId()));
        }
        return c;
    }

    // DB column max length for original filename.
    private static String truncateFilename(String name) {
        if (name == null || name.isBlank()) return null;
        return name.length() <= 255 ? name : name.substring(0, 255);
    }

    // Lowercase trim for consistent customer history lookup.
    private static String normalizeEmail(String email) {
        if (email == null) return null;
        String trimmed = email.trim().toLowerCase(Locale.ROOT);
        return trimmed.isEmpty() ? null : trimmed;
    }

    // Reject absurd needed-by dates that bypass the HTML date max (~today + 5 years).
    private static void validateTimeline(String timeline) {
        if (timeline == null || timeline.isBlank()) {
            return;
        }
        Matcher matcher = NEEDED_BY_DATE.matcher(timeline.trim());
        if (!matcher.matches()) {
            return;
        }
        LocalDate neededBy;
        try {
            neededBy = LocalDate.parse(matcher.group(1));
        } catch (DateTimeParseException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Needed-by date is invalid.");
        }
        LocalDate today = LocalDate.now();
        if (neededBy.isBefore(today)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose a future date.");
        }
        if (neededBy.isAfter(today.plusYears(TIMELINE_MAX_YEARS_AHEAD))) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Choose a date within the next 5 years.");
        }
    }

    // Pickup needs no address. Dropoff requires address line 1.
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
    }

    // Builds shape fields and human readable dimensions string for admin emails.
    private static void applyDimensions(Commission commission, CommissionRequest request) {
        String shape = blankToNull(request.getShape());
        String width = blankToNull(request.getWidth());
        String height = blankToNull(request.getHeight());
        String diameter = blankToNull(request.getDiameter());
        String dimUnit = blankToNull(request.getDimUnit());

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
        commission.setDimensions(formatDimensionsDisplay(shape, width, height, diameter, dimUnit));
    }

    // Shared display string with frontend formatDimensionsDisplay helper.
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

    // Trims blank strings to null for optional DB columns.
    private static String blankToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
