package com.sandrasart.commissionservice.notification;

import com.sandrasart.commissionservice.entity.Commission;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

// Gmail SMTP notifications for commission events.
// @Async keeps SMTP off the HTTP request thread so create/offer/reject do not hang.
// Failures are logged only so request flows are not rolled back by email outages.
@Component
public class GmailNotificationAdapter implements NotificationPort {

    private static final Logger log = LoggerFactory.getLogger(GmailNotificationAdapter.class);

    // Public studio inbox shown in customer footers (hardcoded, not from env).
    private static final String STUDIO_CONTACT_EMAIL = "hello@sandraarmstrong.com";

    private final JavaMailSender mailSender;
    // SMTP from address. Usually spring.mail.username.
    private final String fromEmail;
    // Sandra inbox for new commission alerts (APP_ADMIN_EMAIL).
    private final String adminEmail;
    // Gmail EMAIL_ENABLED stub. When false, logs [EMAIL STUB] and skips SMTP (local and CI safe).
    private final boolean emailEnabled;
    // Public site base for guest track links and contact page URLs.
    private final String frontendBaseUrl;

    public GmailNotificationAdapter(JavaMailSender mailSender,
                                    @Value("${spring.mail.username}") String fromEmail,
                                    @Value("${app.admin.email:hello@sandraarmstrong.com}") String adminEmail,
                                    @Value("${app.email.enabled:true}") boolean emailEnabled,
                                    @Value("${app.frontend.base-url:http://localhost:3000}") String frontendBaseUrl) {
        this.mailSender = mailSender;
        this.fromEmail = fromEmail;
        this.adminEmail = adminEmail;
        this.emailEnabled = emailEnabled;
        // Strip trailing slash so guest URLs concatenate cleanly.
        this.frontendBaseUrl = frontendBaseUrl.endsWith("/")
                ? frontendBaseUrl.substring(0, frontendBaseUrl.length() - 1)
                : frontendBaseUrl;
    }

    // Email hop to Sandra when a new commission is submitted.
    // Soft-fail. Commission row is already saved. SMTP errors are logged only.
    @Async
    @Override
    public void notifyAdminNewCommission(Commission commission) {
        if (!emailEnabled) {
            // Local and CI stub. Skips SMTP when EMAIL_ENABLED is false.
            log.info("[EMAIL STUB] Admin new commission {} disabled", ref(commission));
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sandra Armstrong");
            // APP_ADMIN_EMAIL studio inbox, not the SMTP From username.
            helper.setTo(adminEmail);
            helper.setSubject("New commission request " + ref(commission));
            helper.setText(buildAdminNewCommissionHtml(commission), true);
            mailSender.send(message);
            log.info("[EMAIL] Admin notified of new commission {}", ref(commission));
        } catch (Exception e) {
            // Soft-fail. Create still succeeded for the customer.
            log.error("[EMAIL] Failed to notify admin of commission {}: {}", ref(commission), e.getMessage());
        }
    }

    // Email hop after public create. Guest track link, no account required.
    // Soft-fail. Create response already returned uploadToken to the client.
    @Async
    @Override
    public void notifyCustomerSubmitted(Commission commission) {
        if (!emailEnabled) {
            log.info("[EMAIL STUB] Submit confirmation for commission {} disabled", ref(commission));
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sandra Armstrong");
            helper.setTo(commission.getEmail());
            helper.setSubject("We received your commission request");
            helper.setText(buildCustomerSubmittedHtml(commission), true);
            mailSender.send(message);
            log.info("[EMAIL] Submit confirmation sent to {} for commission {}", commission.getEmail(), ref(commission));
        } catch (Exception e) {
            // Soft-fail. Customer can still use the JSON uploadToken from the create response.
            log.error("[EMAIL] Failed to send submit confirmation for commission {}: {}", ref(commission), e.getMessage());
        }
    }

    // Email hop after admin declines. Status becomes Closed.
    // Soft-fail. Closed status is already persisted before this method runs.
    @Async
    @Override
    public void notifyCustomerStatusUpdate(Commission commission) {
        if (!emailEnabled) {
            log.info("[EMAIL STUB] Status update for commission {} disabled", ref(commission));
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sandra Armstrong");
            helper.setTo(commission.getEmail());
            helper.setSubject(getStatusSubject(commission.getStatus()));
            helper.setText(buildCustomerStatusHtml(commission), true);
            mailSender.send(message);
            log.info("[EMAIL] Status update ({}) sent to {} for commission {}", commission.getStatus(), commission.getEmail(), ref(commission));
        } catch (Exception e) {
            // Soft-fail. Decline stays Closed even when Gmail is down.
            log.error("[EMAIL] Failed to send status update for commission {}: {}", ref(commission), e.getMessage());
        }
    }

    // Email hop after admin offer. Includes full CAD offer amount and guest pay link.
    // Soft-fail. Awaiting Payment status is already saved before this method runs.
    @Async
    @Override
    public void notifyCustomerOffer(Commission commission) {
        if (!emailEnabled) {
            log.info("[EMAIL STUB] Offer for commission {} disabled", ref(commission));
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sandra Armstrong");
            helper.setTo(commission.getEmail());
            helper.setSubject("Your commission offer is ready");
            helper.setText(buildCustomerOfferHtml(commission), true);
            mailSender.send(message);
            log.info("[EMAIL] Offer sent to {} for commission {}", commission.getEmail(), ref(commission));
        } catch (Exception e) {
            log.error("[EMAIL] Failed to send offer for commission {}: {}", ref(commission), e.getMessage());
        }
    }

    // Email hop after payment. Confirms In Progress and points to studio contact.
    @Async
    @Override
    public void notifyCustomerPaid(Commission commission) {
        if (!emailEnabled) {
            log.info("[EMAIL STUB] Paid confirmation for commission {} disabled", ref(commission));
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sandra Armstrong");
            helper.setTo(commission.getEmail());
            helper.setSubject("Commission payment received");
            helper.setText(buildCustomerPaidHtml(commission), true);
            mailSender.send(message);
            log.info("[EMAIL] Paid confirmation sent to {} for commission {}", commission.getEmail(), ref(commission));
        } catch (Exception e) {
            log.error("[EMAIL] Failed to send paid confirmation for commission {}: {}", ref(commission), e.getMessage());
        }
    }

    // Subject line for decline emails (Closed only in current flow).
    private String getStatusSubject(String status) {
        return "Closed".equals(status)
                ? "Commission update: Closed"
                : "Commission update: " + status;
    }

    // HTML for Sandra inbox when public create completes.
    private String buildAdminNewCommissionHtml(Commission commission) {
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">New commission request %s</h2>
                  <p><strong>From:</strong> %s %s &lt;%s&gt;</p>
                  <p><strong>Piece type:</strong> %s</p>
                  <p><strong>Budget:</strong> %s</p>
                  <p><strong>Timeline:</strong> %s</p>
                  <p><strong>Fulfillment:</strong> %s</p>
                  <p><strong>Address:</strong> %s</p>
                  <p><strong>Fulfillment notes:</strong> %s</p>
                  <div style="background: #f9f5f0; padding: 16px; border-left: 4px solid #6b4c2a; margin: 16px 0;">
                    <p>%s</p>
                  </div>
                  <p style="color: #888; font-size: 14px;">This message is automated. Replies are not monitored.</p>
                  <p>Thanks,<br>
                  Sandra</p>
                </body>
                </html>
                """.formatted(
                fmt(ref(commission)),
                fmt(commission.getFirstName()), fmt(commission.getLastName()), fmt(commission.getEmail()),
                fmt(commission.getPieceType()),
                fmt(commission.getBudgetRange()),
                fmt(commission.getTimeline()),
                fmt(fulfillmentMethodLabel(commission.getFulfillmentMethod())),
                fmt(formatAddressLines(commission.getAddressLine1(), commission.getAddressLine2())),
                fmt(commission.getFulfillmentNotes()),
                fmt(commission.getDescription())
        );
    }

    // HTML for customer after public create with guest track URL.
    private String buildCustomerSubmittedHtml(Commission commission) {
        String trackUrl = guestAccessUrl(commission);
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">We received your request</h2>
                  <p>Hi %s,</p>
                  <p><strong>Request number:</strong> %s</p>
                  <p>I will review your brief and reply with an accept or decline. You can track this request with the link below (no account needed).</p>
                  <p><a href="%s" style="color: #6b4c2a;">View your request</a></p>
                  <p style="color: #888; font-size: 14px;">This message is automated. For follow-up, email <a href="mailto:%s" style="color: #6b4c2a;">%s</a> and include your request number, or visit the <a href="%s/contact" style="color: #6b4c2a;">Contact page</a>.</p>
                  <br>
                  <p>Thanks,<br>
                  Sandra</p>
                </body>
                </html>
                """.formatted(
                fmt(commission.getFirstName()),
                fmt(ref(commission)),
                trackUrl,
                STUDIO_CONTACT_EMAIL,
                STUDIO_CONTACT_EMAIL,
                frontendBaseUrl
        );
    }

    // HTML for customer after admin decline.
    private String buildCustomerStatusHtml(Commission commission) {
        String statusMessage = switch (commission.getStatus()) {
            case "Closed" -> "Your commission request cannot be taken on at this time. You may submit a new request later.";
            default -> "There has been an update to your commission request.";
        };
        // Optional admin note block when a decline message was stored.
        String adminNote = commission.getAdminReply() != null && !commission.getAdminReply().isBlank()
                ? "<div style=\"background: #f9f5f0; padding: 16px; border-left: 4px solid #6b4c2a; margin: 16px 0;\"><p>"
                + fmt(commission.getAdminReply())
                + "</p></div>"
                : "";
        String trackUrl = guestAccessUrl(commission);
        String contactLine = studioContactHtml(commission);
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">Commission update: %s</h2>
                  <p>Hi %s,</p>
                  <p><strong>Request number:</strong> %s</p>
                  <p>%s</p>
                  %s
                  %s
                  <p><a href="%s" style="color: #6b4c2a;">View your request</a></p>
                  <p style="color: #888; font-size: 14px;">This message is automated. For follow-up, email <a href="mailto:%s" style="color: #6b4c2a;">%s</a> and include your request number, or visit the <a href="%s/contact" style="color: #6b4c2a;">Contact page</a>.</p>
                  <br>
                  <p>Thanks,<br>
                  Sandra</p>
                </body>
                </html>
                """.formatted(
                fmt(commission.getStatus()),
                fmt(commission.getFirstName()),
                fmt(ref(commission)),
                statusMessage,
                adminNote,
                contactLine,
                trackUrl,
                STUDIO_CONTACT_EMAIL,
                STUDIO_CONTACT_EMAIL,
                frontendBaseUrl
        );
    }

    // HTML for customer after admin offer. Pay CTA uses the guest access token.
    private String buildCustomerOfferHtml(Commission commission) {
        String amount = commission.getOfferAmount() != null
                ? "CA$" + commission.getOfferAmount().toPlainString()
                : "";
        String payUrl = guestAccessUrl(commission);
        String contactLine = studioContactHtml(commission);
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">Your commission offer is ready</h2>
                  <p>Hi %s,</p>
                  <p><strong>Request number:</strong> %s</p>
                  <p><strong>Offer amount:</strong> %s</p>
                  <div style="background: #f9f5f0; padding: 16px; border-left: 4px solid #6b4c2a; margin: 16px 0;">
                    <p>%s</p>
                  </div>
                  %s
                  <p>Pay the offer amount to accept and start your commission. No account is required.</p>
                  <p><a href="%s" style="color: #6b4c2a;">View offer and pay</a></p>
                  <p style="color: #888; font-size: 14px;">This message is automated. For follow-up after you pay, email <a href="mailto:%s" style="color: #6b4c2a;">%s</a> and include your request number.</p>
                  <br>
                  <p>Thanks,<br>
                  Sandra</p>
                </body>
                </html>
                """.formatted(
                fmt(commission.getFirstName()),
                fmt(ref(commission)),
                fmt(amount),
                fmt(commission.getAdminReply()),
                contactLine,
                payUrl,
                STUDIO_CONTACT_EMAIL,
                STUDIO_CONTACT_EMAIL
        );
    }

    // HTML for customer after payment succeeds.
    private String buildCustomerPaidHtml(Commission commission) {
        String amount = commission.getOfferAmount() != null
                ? "CA$" + commission.getOfferAmount().toPlainString()
                : "";
        String trackUrl = guestAccessUrl(commission);
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">Payment received</h2>
                  <p>Hi %s,</p>
                  <p><strong>Request number:</strong> %s</p>
                  <p><strong>Amount paid:</strong> %s</p>
                  <p>Your commission is now in progress. Next steps will come by email from %s.</p>
                  <p><a href="%s" style="color: #6b4c2a;">View your request</a></p>
                  <p style="color: #888; font-size: 14px;">This message is automated. Reply to Sandra at <a href="mailto:%s" style="color: #6b4c2a;">%s</a> and include your request number.</p>
                  <br>
                  <p>Thanks,<br>
                  Sandra</p>
                </body>
                </html>
                """.formatted(
                fmt(commission.getFirstName()),
                fmt(ref(commission)),
                fmt(amount),
                fmt(preferredContactEmail(commission)),
                trackUrl,
                STUDIO_CONTACT_EMAIL,
                STUDIO_CONTACT_EMAIL
        );
    }

    // Prefer claimed admin email when present, else studio inbox.
    private String preferredContactEmail(Commission commission) {
        String assigned = commission.getAssignedAdminEmail();
        if (assigned != null && !assigned.isBlank()) {
            return assigned.trim();
        }
        return STUDIO_CONTACT_EMAIL;
    }

    // Guest email deep link. Token is the capability secret (not publicCode).
    private String guestAccessUrl(Commission commission) {
        String token = commission.getAccessToken();
        if (token == null || token.isBlank()) {
            // Fallback when token is missing mid-migration or after clear.
            return frontendBaseUrl + "/contact";
        }
        return frontendBaseUrl + "/request/access/" + token;
    }

    // Prefer public request number. Fall back to numeric id for older rows mid-migration.
    private static String ref(Commission commission) {
        if (commission.getPublicCode() != null && !commission.getPublicCode().isBlank()) {
            return commission.getPublicCode();
        }
        return commission.getId() == null ? "" : String.valueOf(commission.getId());
    }

    // Studio contact block when a staff claim exists.
    private static String studioContactHtml(Commission commission) {
        String email = commission.getAssignedAdminEmail();
        if (email == null || email.isBlank()) {
            return "";
        }
        String name = ((commission.getAssignedAdminFirstName() == null ? "" : commission.getAssignedAdminFirstName().trim())
                + " "
                + (commission.getAssignedAdminLastName() == null ? "" : commission.getAssignedAdminLastName().trim())).trim();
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

    // Escape percent signs so user text does not break String.formatted.
    private static String fmt(Object value) {
        if (value == null) return "";
        return String.valueOf(value).replace("%", "%%");
    }

    // Human label for pickup or dropoff in admin email.
    private static String fulfillmentMethodLabel(String method) {
        if (method == null || method.isBlank()) {
            return "";
        }
        return switch (method.trim().toLowerCase()) {
            case "pickup" -> "Pickup in Calgary";
            case "dropoff" -> "Drop-off in Calgary";
            default -> method.trim();
        };
    }

    // Joins address lines for admin notification body.
    private static String formatAddressLines(String line1, String line2) {
        String a = line1 == null ? "" : line1.trim();
        String b = line2 == null ? "" : line2.trim();
        if (a.isEmpty()) {
            return b;
        }
        if (b.isEmpty()) {
            return a;
        }
        return a + ", " + b;
    }
}
