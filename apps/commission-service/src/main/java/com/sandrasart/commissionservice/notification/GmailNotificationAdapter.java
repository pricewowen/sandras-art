package com.sandrasart.commissionservice.notification;

import com.sandrasart.commissionservice.entity.Commission;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;

// Gmail SMTP notifications for commission events
@Component
public class GmailNotificationAdapter implements NotificationPort {

    private static final Logger log = LoggerFactory.getLogger(GmailNotificationAdapter.class);

    private static final String STUDIO_CONTACT_EMAIL = "hello@sandraarmstrong.com";

    private final JavaMailSender mailSender;
    // SMTP from address. Usually spring.mail.username
    private final String fromEmail;
    // Sandra inbox for new commission alerts
    private final String adminEmail;
    // Public site base for contact links in customer emails
    private final String frontendBaseUrl;

    public GmailNotificationAdapter(JavaMailSender mailSender,
                                    @Value("${spring.mail.username}") String fromEmail,
                                    @Value("${app.admin.email:noreply.sandrasart@gmail.com}") String adminEmail,
                                    @Value("${app.frontend.base-url:http://localhost:3000}") String frontendBaseUrl) {
        this.mailSender = mailSender;
        this.fromEmail = fromEmail;
        this.adminEmail = adminEmail;
        this.frontendBaseUrl = frontendBaseUrl.endsWith("/")
                ? frontendBaseUrl.substring(0, frontendBaseUrl.length() - 1)
                : frontendBaseUrl;
    }

    // Sends email to Sandra when a new commission is submitted
    @Override
    public void notifyAdminNewCommission(Commission commission) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sandra Armstrong");
            helper.setTo(adminEmail);
            helper.setSubject("New commission request " + ref(commission));
            helper.setText(buildAdminNewCommissionHtml(commission), true);
            mailSender.send(message);
            log.info("[EMAIL] Admin notified of new commission {}", ref(commission));
        } catch (Exception e) {
            log.error("[EMAIL] Failed to notify admin of commission {}: {}", ref(commission), e.getMessage());
        }
    }

    // Guest track link after public create (no account required).
    @Override
    public void notifyCustomerSubmitted(Commission commission) {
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
            log.error("[EMAIL] Failed to send submit confirmation for commission {}: {}", ref(commission), e.getMessage());
        }
    }

    // Sends reply email to customer when Sandra responds to their commission
    @Override
    public void notifyCustomerReply(Commission commission) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sandra Armstrong");
            helper.setTo(commission.getEmail());
            helper.setSubject("Update on your commission request");
            helper.setText(buildCustomerReplyHtml(commission), true);
            mailSender.send(message);
            log.info("[EMAIL] Customer reply sent to {} for commission {}", commission.getEmail(), ref(commission));
        } catch (Exception e) {
            log.error("[EMAIL] Failed to send reply to customer for commission {}: {}", ref(commission), e.getMessage());
        }
    }

    // Sends status update email to customer when commission is declined
    @Override
    public void notifyCustomerStatusUpdate(Commission commission) {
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
            log.error("[EMAIL] Failed to send status update for commission {}: {}", ref(commission), e.getMessage());
        }
    }

    @Override
    public void notifyCustomerOffer(Commission commission) {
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

    @Override
    public void notifyCustomerPaid(Commission commission) {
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

    // Subject line for decline and other status emails
    private String getStatusSubject(String status) {
        return switch (status) {
            case "Closed" -> "Commission update: Closed";
            case "Awaiting Payment" -> "Your commission offer is ready";
            case "In Progress" -> "Commission update: In Progress";
            default -> "Commission update: " + status;
        };
    }

    // HTML for Sandra inbox when public create completes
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

    // HTML for customer after public create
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

    // HTML for customer after admin reply hop
    private String buildCustomerReplyHtml(Commission commission) {
        String trackUrl = guestAccessUrl(commission);
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">Update on your commission request</h2>
                  <p>Hi %s,</p>
                  <p><strong>Request number:</strong> %s</p>
                  <div style="background: #f9f5f0; padding: 16px; border-left: 4px solid #6b4c2a; margin: 16px 0;">
                    <p>%s</p>
                  </div>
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
                fmt(commission.getAdminReply()),
                trackUrl,
                STUDIO_CONTACT_EMAIL,
                STUDIO_CONTACT_EMAIL,
                frontendBaseUrl
        );
    }

    // HTML for customer after admin decline
    private String buildCustomerStatusHtml(Commission commission) {
        String statusMessage = switch (commission.getStatus()) {
            case "Closed" -> "Your commission request cannot be taken on at this time. You may submit a new request later.";
            default -> "There has been an update to your commission request.";
        };
        String adminNote = commission.getAdminReply() != null && !commission.getAdminReply().isBlank()
                ? "<div style=\"background: #f9f5f0; padding: 16px; border-left: 4px solid #6b4c2a; margin: 16px 0;\"><p>"
                + fmt(commission.getAdminReply())
                + "</p></div>"
                : "";
        String trackUrl = guestAccessUrl(commission);
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">Commission update: %s</h2>
                  <p>Hi %s,</p>
                  <p><strong>Request number:</strong> %s</p>
                  <p>%s</p>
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
                trackUrl,
                STUDIO_CONTACT_EMAIL,
                STUDIO_CONTACT_EMAIL,
                frontendBaseUrl
        );
    }

    private String buildCustomerOfferHtml(Commission commission) {
        String amount = commission.getOfferAmount() != null
                ? "$" + commission.getOfferAmount().toPlainString() + " CAD"
                : "";
        String payUrl = guestAccessUrl(commission);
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
                payUrl,
                STUDIO_CONTACT_EMAIL,
                STUDIO_CONTACT_EMAIL
        );
    }

    private String buildCustomerPaidHtml(Commission commission) {
        String amount = commission.getOfferAmount() != null
                ? "$" + commission.getOfferAmount().toPlainString() + " CAD"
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
                STUDIO_CONTACT_EMAIL,
                trackUrl,
                STUDIO_CONTACT_EMAIL,
                STUDIO_CONTACT_EMAIL
        );
    }

    // Guest email deep link. Token is the capability secret (not publicCode).
    private String guestAccessUrl(Commission commission) {
        String token = commission.getAccessToken();
        if (token == null || token.isBlank()) {
            return frontendBaseUrl + "/contact";
        }
        return frontendBaseUrl + "/request/access/" + token;
    }

    // Prefer public request number; fall back to numeric id for older rows mid-migration.
    private static String ref(Commission commission) {
        if (commission.getPublicCode() != null && !commission.getPublicCode().isBlank()) {
            return commission.getPublicCode();
        }
        return commission.getId() == null ? "" : String.valueOf(commission.getId());
    }

    // Escape percent signs so user text does not break String.formatted
    private static String fmt(Object value) {
        if (value == null) return "";
        return String.valueOf(value).replace("%", "%%");
    }

    // Human label for pickup or dropoff in admin email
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

    // Joins address lines for admin notification body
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
