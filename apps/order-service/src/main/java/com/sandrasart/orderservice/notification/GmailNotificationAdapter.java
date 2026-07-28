package com.sandrasart.orderservice.notification;

import com.sandrasart.orderservice.entity.ShopOrder;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

// Gmail SMTP notifications for shop order events.
// @Async keeps SMTP off the HTTP request thread so create/status-update do not hang.
// Failures are logged only so request flows are not rolled back by email outages.
@Component
public class GmailNotificationAdapter implements NotificationPort {

    private static final Logger log = LoggerFactory.getLogger(GmailNotificationAdapter.class);

    // Public studio inbox shown in email footers. Hardcoded, not from env.
    private static final String STUDIO_CONTACT_EMAIL = "hello@sandraarmstrong.com";

    private final JavaMailSender mailSender;
    // SMTP from address. Usually spring.mail.username from GMAIL_USERNAME.
    private final String fromEmail;
    // Public site base for guest track and contact links.
    private final String frontendBaseUrl;
    // Wired from app.email.enabled (EMAIL_ENABLED). When false, logs stub instead of SMTP.
    private final boolean emailEnabled;

    public GmailNotificationAdapter(
            JavaMailSender mailSender,
            @Value("${spring.mail.username}") String fromEmail,
            @Value("${app.frontend.base-url:http://localhost:3000}") String frontendBaseUrl,
            @Value("${app.email.enabled:true}") boolean emailEnabled) {
        this.mailSender = mailSender;
        this.fromEmail = fromEmail;
        // Strip trailing slash so path joins stay clean.
        this.frontendBaseUrl = frontendBaseUrl.endsWith("/")
                ? frontendBaseUrl.substring(0, frontendBaseUrl.length() - 1)
                : frontendBaseUrl;
        this.emailEnabled = emailEnabled;
    }

    // Email hop after internal webhook create. Confirmation includes the guest track URL.
    // Soft-fail. Order row is already committed. SMTP errors are logged only.
    @Async
    @Override
    public void notifyCustomerOrderCreated(ShopOrder order) {
        if (!emailEnabled) {
            // Local and CI stub. Skips SMTP when EMAIL_ENABLED is false.
            log.info("[EMAIL STUB] Order confirmation for {} disabled", ref(order));
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sandra Armstrong");
            helper.setTo(order.getEmail());
            helper.setSubject("Your order " + ref(order));
            helper.setText(buildOrderCreatedHtml(order), true);
            mailSender.send(message);
            log.info("[EMAIL] Order confirmation sent to {} for order {}", order.getEmail(), ref(order));
        } catch (Exception e) {
            // Soft-fail. Order row already saved. Email loss is logged only and does not throw.
            log.error("[EMAIL] Failed to send order confirmation for {}: {}", ref(order), e.getMessage());
        }
    }

    // Email hop after admin status change. Includes studio contact when an admin is assigned.
    // Soft-fail. Status update already saved. SMTP errors are logged only.
    @Async
    @Override
    public void notifyCustomerOrderStatusUpdate(ShopOrder order) {
        if (!emailEnabled) {
            log.info("[EMAIL STUB] Order status update for {} disabled", ref(order));
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sandra Armstrong");
            helper.setTo(order.getEmail());
            helper.setSubject("Order " + ref(order) + " update");
            helper.setText(buildOrderStatusHtml(order), true);
            mailSender.send(message);
            log.info("[EMAIL] Order status update ({}) sent to {} for order {}",
                    order.getStatus(), order.getEmail(), ref(order));
        } catch (Exception e) {
            // Soft-fail. Fulfillment status stays updated even when Gmail is down.
            log.error("[EMAIL] Failed to send order status update for {}: {}", ref(order), e.getMessage());
        }
    }

    // HTML body for post-create confirmation with piece, total, and guest track link.
    private String buildOrderCreatedHtml(ShopOrder order) {
        String amount = order.getTotalAmount() != null
                ? "CA$" + order.getTotalAmount().toPlainString()
                : "";
        String trackUrl = guestAccessUrl(order);
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">Order received</h2>
                  <p>Hi %s,</p>
                  <p><strong>Order number:</strong> %s</p>
                  <p><strong>Piece:</strong> %s</p>
                  <p><strong>Total:</strong> %s</p>
                  <p>Thank you for your purchase. Track fulfillment with the link below (no account needed).</p>
                  <p><a href="%s" style="color: #6b4c2a;">View your order</a></p>
                  <p style="color: #888; font-size: 14px;">This message is automated. For help, email <a href="mailto:%s" style="color: #6b4c2a;">%s</a> and include your order number, or visit the <a href="%s/contact" style="color: #6b4c2a;">Contact page</a>.</p>
                  <br>
                  <p>Thanks,<br>
                  Sandra</p>
                </body>
                </html>
                """.formatted(
                fmt(order.getFirstName()),
                fmt(ref(order)),
                fmt(order.getArtworkTitle()),
                fmt(amount),
                trackUrl,
                STUDIO_CONTACT_EMAIL,
                STUDIO_CONTACT_EMAIL,
                frontendBaseUrl
        );
    }

    // HTML body for status update with optional assigned admin contact line.
    private String buildOrderStatusHtml(ShopOrder order) {
        String trackUrl = guestAccessUrl(order);
        String contactLine = studioContactHtml(order);
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">Order update</h2>
                  <p>Hi %s,</p>
                  <p><strong>Order number:</strong> %s</p>
                  <p><strong>Piece:</strong> %s</p>
                  <p><strong>Status:</strong> %s</p>
                  %s
                  <p><a href="%s" style="color: #6b4c2a;">View your order</a></p>
                  <p style="color: #888; font-size: 14px;">This message is automated. For help, email <a href="mailto:%s" style="color: #6b4c2a;">%s</a> and include your order number, or visit the <a href="%s/contact" style="color: #6b4c2a;">Contact page</a>.</p>
                  <br>
                  <p>Thanks,<br>
                  Sandra</p>
                </body>
                </html>
                """.formatted(
                fmt(order.getFirstName()),
                fmt(ref(order)),
                fmt(order.getArtworkTitle()),
                fmt(order.getStatus()),
                contactLine,
                trackUrl,
                STUDIO_CONTACT_EMAIL,
                STUDIO_CONTACT_EMAIL,
                frontendBaseUrl
        );
    }

    // Optional studio contact paragraph from assignee snapshot. Empty when unassigned.
    private static String studioContactHtml(ShopOrder order) {
        String email = order.getAssignedAdminEmail();
        if (email == null || email.isBlank()) {
            return "";
        }
        String name = ((order.getAssignedAdminFirstName() == null ? "" : order.getAssignedAdminFirstName().trim())
                + " "
                + (order.getAssignedAdminLastName() == null ? "" : order.getAssignedAdminLastName().trim())).trim();
        if (name.isEmpty()) {
            name = email.trim();
        }
        return "<p><strong>Your studio contact:</strong> "
                + fmt(name)
                + " (<a href=\"mailto:"
                + fmt(email.trim())
                + "\" style=\"color: #6b4c2a;\">"
                + fmt(email.trim())
                + "</a>)</p>";
    }

    // Guest track URL from access token. Falls back to contact page when token is missing.
    private String guestAccessUrl(ShopOrder order) {
        String token = order.getAccessToken();
        if (token == null || token.isBlank()) {
            return frontendBaseUrl + "/contact";
        }
        return frontendBaseUrl + "/order/access/" + token;
    }

    // Prefer public SO code for subjects and bodies. Legacy numeric id when code is blank.
    private static String ref(ShopOrder order) {
        if (order.getPublicCode() != null && !order.getPublicCode().isBlank()) {
            return order.getPublicCode();
        }
        return order.getId() == null ? "" : String.valueOf(order.getId());
    }

    // Escapes percent so String.formatted does not treat buyer text as format specs.
    private static String fmt(Object value) {
        if (value == null) return "";
        return String.valueOf(value).replace("%", "%%");
    }
}
