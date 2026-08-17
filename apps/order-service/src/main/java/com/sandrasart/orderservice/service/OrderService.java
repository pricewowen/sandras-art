package com.sandrasart.orderservice.service;

import com.sandrasart.orderservice.dto.OrderCreateRequest;
import com.sandrasart.orderservice.dto.OrderStatusRequest;
import com.sandrasart.orderservice.entity.ShopOrder;
import com.sandrasart.orderservice.notification.NotificationPort;
import com.sandrasart.orderservice.repository.ShopOrderRepository;
import com.sandrasart.common.Emails;
import com.sandrasart.common.PublicRefCodes;
import com.sandrasart.security.SecurityRoles;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

// Business logic for shop order create, list, and status updates.
@Service
public class OrderService {

    // Guest status link lifetime from create.
    private static final int ACCESS_TOKEN_DAYS = 90;

    // Allowed fulfillment lifecycle values for admin PATCH /orders/{id}/status.
    private static final Set<String> ALLOWED_STATUSES = Set.of(
            "Pending", "Preparing", "Ready", "Completed", "Cancelled"
    );

    private final ShopOrderRepository shopOrderRepository;
    // Port for confirmation and status update emails.
    private final NotificationPort notificationPort;

    public OrderService(ShopOrderRepository shopOrderRepository, NotificationPort notificationPort) {
        this.shopOrderRepository = shopOrderRepository;
        this.notificationPort = notificationPort;
    }

    // Data hop: OrderController.createInternal then persist shop order then confirmation email.
    // Artwork-service Stripe webhook posts buyer and piece fields here with X-Internal-Secret.
    public ShopOrder create(OrderCreateRequest req) {
        // Prevent duplicate open orders when Stripe webhook retries for the same artwork.
        Optional<ShopOrder> existing = findOpenOrderForArtwork(req.getArtworkId());
        if (existing.isPresent()) {
            // Idempotent return. No second row, no second confirmation email.
            return existing.get();
        }

        ShopOrder order = new ShopOrder();
        // Allocates unique SO… public code checked against the repository.
        order.setPublicCode(PublicRefCodes.nextOrderCode(
                shopOrderRepository::existsByPublicCodeIgnoreCase));
        order.setFirstName(req.getFirstName());
        order.setLastName(req.getLastName());
        order.setEmail(Emails.normalize(req.getEmail()));
        order.setPhone(req.getPhone());
        // Pickup clears address. Dropoff requires line 1.
        applyFulfillment(order, req);
        // Artwork fields come from Stripe webhook metadata originally set at checkout.
        order.setArtworkId(req.getArtworkId());
        order.setArtworkTitle(req.getArtworkTitle());
        order.setTotalAmount(req.getTotalAmount());
        // Every new order starts in Pending until admin moves it forward.
        order.setStatus("Pending");
        // Orders are created after payment. Artwork-service Stripe webhook is the caller.
        order.setPaidAt(LocalDateTime.now());
        // Mints guest track token used in the confirmation email link.
        mintAccessToken(order);
        ShopOrder saved = shopOrderRepository.save(order);
        // Email hop. Confirmation with guest track URL goes to buyer.
        notificationPort.notifyCustomerOrderCreated(saved);
        return saved;
    }

    // Guest status page via email access token. Uniform 404 for missing/expired.
    public ShopOrder getByAccessToken(String accessToken) {
        if (accessToken == null || accessToken.isBlank()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found");
        }
        ShopOrder order = shopOrderRepository.findByAccessToken(accessToken.trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
        LocalDateTime expires = order.getAccessTokenExpiresAt();
        // Expired tokens look the same as missing so guests cannot enumerate.
        if (expires == null || expires.isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found");
        }
        return order;
    }

    // 128-bit hex token bound to this order for email guest links.
    private static void mintAccessToken(ShopOrder order) {
        order.setAccessToken(UUID.randomUUID().toString().replace("-", ""));
        order.setAccessTokenExpiresAt(LocalDateTime.now().plusDays(ACCESS_TOKEN_DAYS));
    }

    // Finds newest non-Cancelled order for an artwork, used for webhook idempotency.
    private Optional<ShopOrder> findOpenOrderForArtwork(Long artworkId) {
        if (artworkId == null) {
            return Optional.empty();
        }
        return shopOrderRepository
                .findFirstByArtworkIdAndStatusNotIgnoreCaseOrderByDateCreatedDesc(artworkId, "Cancelled");
    }

    // Admin inbox sorted newest first. SUPER_ADMIN sees all; ADMIN only own assignee.
    public List<ShopOrder> getAll(Authentication authentication) {
        if (SecurityRoles.isSuperAdmin(authentication)) {
            return shopOrderRepository.findAllByOrderByDateCreatedDesc();
        }
        // ADMIN inbox: unassigned rows plus rows claimed by this admin.
        return shopOrderRepository.findAdminInbox(callerEmail(authentication));
    }

    // Customer history for the email taken from JWT subject.
    public List<ShopOrder> getMine(String email) {
        if (email == null || email.isBlank()) {
            return List.of();
        }
        return shopOrderRepository.findByEmailIgnoreCaseOrderByDateCreatedDesc(email.trim());
    }

    // Internal hop from auth confirm-email-change. Reassigns ownership email on matching rows.
    // Idempotent when old and new already match or no rows exist (returns 0).
    @Transactional
    public int reassignEmail(String oldEmail, String newEmail) {
        String from = Emails.normalize(oldEmail);
        String to = Emails.normalize(newEmail);
        if (from == null || from.isBlank() || to == null || to.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "oldEmail and newEmail are required");
        }
        if (from.equals(to)) {
            return 0;
        }
        List<ShopOrder> rows = shopOrderRepository.findByEmailIgnoreCaseOrderByDateCreatedDesc(from);
        for (ShopOrder order : rows) {
            order.setEmail(to);
        }
        if (!rows.isEmpty()) {
            shopOrderRepository.saveAll(rows);
        }
        return rows.size();
    }

    // Customer detail. 404 when missing or owned by a different email.
    public ShopOrder getMineByKey(String email, String key) {
        ShopOrder order = resolve(key);
        if (email == null || email.isBlank()
                || order.getEmail() == null
                || !order.getEmail().equalsIgnoreCase(email.trim())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found");
        }
        return order;
    }

    // Admin detail by numeric primary key
    public ShopOrder getById(Long id) {
        return shopOrderRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
    }

    // Resolve SO… public code or legacy numeric id for URL path segments.
    public ShopOrder resolve(String key) {
        if (key == null || key.isBlank()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found");
        }
        String trimmed = key.trim();
        if (PublicRefCodes.looksLikeOrderCode(trimmed)) {
            // Prefer SO… public code path used by account and admin UI URLs.
            return shopOrderRepository.findByPublicCodeIgnoreCase(PublicRefCodes.normalize(trimmed))
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found"));
        }
        try {
            // Legacy numeric id for older bookmarks and seeds.
            return getById(Long.parseLong(trimmed));
        } catch (NumberFormatException ex) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Order not found");
        }
    }

    // Admin desk detail.
    // SUPER_ADMIN: any row.
    // ADMIN: unassigned rows are visible, claimed rows require assignee match.
    public ShopOrder resolveForAdminView(String key, Authentication authentication) {
        ShopOrder order = resolve(key);
        requireViewAccess(order, authentication);
        return order;
    }

    // Admin status transition with claim/lock. Emails customer when status changes.
    // First successful status update claims the order for the calling admin
    @Transactional
    public ShopOrder updateStatus(String key, OrderStatusRequest req, Authentication authentication) {
        ShopOrder order = resolve(key);
        String status = req.getStatus() == null ? "" : req.getStatus().trim();
        if (!ALLOWED_STATUSES.contains(status)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Invalid status. Use Pending, Preparing, Ready, Completed, or Cancelled");
        }
        String previousStatus = order.getStatus();
        // Assignment hop. Unassigned becomes claimed, or assigned admin must match caller
        claimOrRequireAssignee(order, authentication, req.getAdminFirstName(), req.getAdminLastName());
        if (status.equals(previousStatus)) {
            // Claim-only save when status string did not change
            return shopOrderRepository.save(order);
        }
        order.setStatus(status);
        order.setDateUpdated(LocalDateTime.now());
        ShopOrder saved = shopOrderRepository.save(order);
        // Email hop. Status update with studio contact goes to buyer
        notificationPort.notifyCustomerOrderStatusUpdate(saved);
        return saved;
    }

    // Clears staff claim. Assignee or SUPER_ADMIN only.
    @Transactional
    public ShopOrder unassign(String key, Authentication authentication) {
        ShopOrder order = resolve(key);
        String assigned = order.getAssignedAdminEmail();
        if (assigned == null || assigned.isBlank()) {
            // Already free. No write needed
            return order;
        }
        String caller = callerEmail(authentication);
        if (!assigned.equalsIgnoreCase(caller) && !SecurityRoles.isSuperAdmin(authentication)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Only the assigned admin or a super admin can unassign this order");
        }
        clearAssignee(order);
        order.setDateUpdated(LocalDateTime.now());
        return shopOrderRepository.save(order);
    }

    // Claim on first status update, or require caller to already be the assignee
    private void claimOrRequireAssignee(
            ShopOrder order,
            Authentication authentication,
            String adminFirstName,
            String adminLastName) {
        String caller = callerEmail(authentication);
        String assigned = order.getAssignedAdminEmail();
        if (assigned != null && !assigned.isBlank()) {
            // Locked to another admin. Caller must unassign first
            if (!assigned.equalsIgnoreCase(caller)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                        assignedForbiddenMessage(order.getAssignedAdminFirstName(),
                                order.getAssignedAdminLastName()));
            }
            return;
        }
        // First claim needs display names for customer status emails
        String first = blankToNull(adminFirstName);
        String last = blankToNull(adminLastName);
        if (first == null || last == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Admin first and last name are required to claim this order");
        }
        order.setAssignedAdminEmail(caller);
        order.setAssignedAdminFirstName(first);
        order.setAssignedAdminLastName(last);
        order.setAssignedAt(LocalDateTime.now());
    }

    // View hop. SUPER_ADMIN sees all.
    // ADMIN sees unassigned rows, but for claimed rows must be the assignee.
    private void requireViewAccess(ShopOrder order, Authentication authentication) {
        if (SecurityRoles.isSuperAdmin(authentication)) {
            return;
        }
        String assigned = order.getAssignedAdminEmail();
        // Unassigned is visible to every admin (claim later via updateStatus / first write).
        if (assigned == null || assigned.isBlank()) {
            return;
        }
        // Claimed rows: caller must match assignee.
        String caller = callerEmail(authentication);
        if (!assigned.equalsIgnoreCase(caller)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    assignedForbiddenMessage(order.getAssignedAdminFirstName(),
                            order.getAssignedAdminLastName()));
        }
    }

    // Nulls out assignee snapshot fields so another admin can claim
    private static void clearAssignee(ShopOrder order) {
        order.setAssignedAdminEmail(null);
        order.setAssignedAdminFirstName(null);
        order.setAssignedAdminLastName(null);
        order.setAssignedAt(null);
    }

    // JWT subject is the admin email used for claim and unassign checks
    private static String callerEmail(Authentication authentication) {
        if (authentication == null || authentication.getName() == null || authentication.getName().isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Unauthorized");
        }
        return authentication.getName().trim();
    }

    // Forbidden message names the assignee when first and last are present
    private static String assignedForbiddenMessage(String firstName, String lastName) {
        String name = ((firstName == null ? "" : firstName.trim()) + " "
                + (lastName == null ? "" : lastName.trim())).trim();
        if (name.isEmpty()) {
            return "Assigned to another admin. Unassign or ask them to release it.";
        }
        return "Assigned to " + name + ". Unassign or ask them to release it.";
    }

    // Maps pickup vs dropoff fields from create request onto the entity
    private static void applyFulfillment(ShopOrder order, OrderCreateRequest req) {
        String method = blankToNull(req.getFulfillmentMethod());
        if (method != null) {
            method = method.toLowerCase(Locale.ROOT);
        }
        order.setFulfillmentMethod(method);
        // Dropoff requires a street address, pickup clears address lines
        if ("dropoff".equals(method)) {
            String line1 = blankToNull(req.getAddressLine1());
            if (line1 == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Address line 1 is required for drop-off");
            }
            order.setAddressLine1(line1);
            order.setAddressLine2(blankToNull(req.getAddressLine2()));
        } else {
            order.setAddressLine1(null);
            order.setAddressLine2(null);
        }
        order.setFulfillmentNotes(blankToNull(req.getFulfillmentNotes()));
    }

    // Empty or whitespace becomes null for optional string columns
    private static String blankToNull(String value) {
        if (value == null || value.isBlank()) return null;
        return value.trim();
    }
}
