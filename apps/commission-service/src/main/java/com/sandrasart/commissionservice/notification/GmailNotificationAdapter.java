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

    private final JavaMailSender mailSender;
    private final String fromEmail;
    private final String adminEmail;

    // Injects mail sender, from address, and admin notification address
    public GmailNotificationAdapter(JavaMailSender mailSender,
                                    @Value("${spring.mail.username}") String fromEmail,
                                    @Value("${app.admin.email:noreply.sandrasart@gmail.com}") String adminEmail) {
        this.mailSender = mailSender;
        this.fromEmail = fromEmail;
        this.adminEmail = adminEmail;
    }

    // Sends email to Sandra when a new commission is submitted
    @Override
    public void notifyAdminNewCommission(Commission commission) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sandra Armstrong");
            helper.setTo(adminEmail);
            helper.setSubject("New commission request #" + commission.getId() + " — Sandra Armstrong");
            helper.setText(buildAdminNewCommissionHtml(commission), true);
            mailSender.send(message);
            log.info("[EMAIL] Admin notified of new commission #{}", commission.getId());
        } catch (Exception e) {
            log.error("[EMAIL] Failed to notify admin of commission #{}: {}", commission.getId(), e.getMessage());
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
            helper.setSubject("Sandra has replied to your commission — Sandra Armstrong");
            helper.setText(buildCustomerReplyHtml(commission), true);
            mailSender.send(message);
            log.info("[EMAIL] Customer reply sent to {} for commission #{}", commission.getEmail(), commission.getId());
        } catch (Exception e) {
            log.error("[EMAIL] Failed to send reply to customer for commission #{}: {}", commission.getId(), e.getMessage());
        }
    }

    // Sends status update email to customer when commission status changes to Accepted or Closed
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
            log.info("[EMAIL] Status update ({}) sent to {} for commission #{}", commission.getStatus(), commission.getEmail(), commission.getId());
        } catch (Exception e) {
            log.error("[EMAIL] Failed to send status update for commission #{}: {}", commission.getId(), e.getMessage());
        }
    }

    // Returns subject line based on commission status
    private String getStatusSubject(String status) {
        return switch (status) {
            case "Accepted" -> "Great news — your commission has been accepted! — Sandra Armstrong";
            case "Closed" -> "Update on your commission request — Sandra Armstrong";
            default -> "Update on your commission — Sandra Armstrong";
        };
    }

    // Builds HTML for admin new commission notification
    private String buildAdminNewCommissionHtml(Commission commission) {
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">New Commission Request #%s</h2>
                  <p><strong>From:</strong> %s %s &lt;%s&gt;</p>
                  <p><strong>Piece type:</strong> %s</p>
                  <p><strong>Budget:</strong> %s</p>
                  <p><strong>Timeline:</strong> %s</p>
                  <p><strong>City:</strong> %s</p>
                  <div style="background: #f9f5f0; padding: 16px; border-left: 4px solid #6b4c2a; margin: 16px 0;">
                    <p>%s</p>
                  </div>
                  <p style="color: #6b4c2a;">— Sandra Armstrong Admin Panel</p>
                </body>
                </html>
                """.formatted(
                commission.getId(),
                fmt(commission.getFirstName()), fmt(commission.getLastName()), fmt(commission.getEmail()),
                fmt(commission.getPieceType()),
                fmt(commission.getBudgetRange()),
                fmt(commission.getTimeline()),
                fmt(commission.getCity()),
                fmt(commission.getDescription())
        );
    }

    // Builds HTML for customer reply notification
    private String buildCustomerReplyHtml(Commission commission) {
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">Sandra has replied to your commission</h2>
                  <p>Hi %s,</p>
                  <p><strong>Reference:</strong> #%s</p>
                  <div style="background: #f9f5f0; padding: 16px; border-left: 4px solid #6b4c2a; margin: 16px 0;">
                    <p>%s</p>
                  </div>
                  <p>If you have questions, simply reply to this email.</p>
                  <br>
                  <p style="color: #6b4c2a;">— Sandra Armstrong<br>Sandra Armstrong · Calgary, AB</p>
                </body>
                </html>
                """.formatted(fmt(commission.getFirstName()), commission.getId(), fmt(commission.getAdminReply()));
    }

    // Builds HTML for customer status update notification
    private String buildCustomerStatusHtml(Commission commission) {
        String statusMessage = switch (commission.getStatus()) {
            case "Accepted" -> "Sandra has reviewed your commission and is excited to work with you! She will be in touch shortly to discuss the next steps and payment details.";
            case "Closed" -> "Thank you for your interest in a custom piece. Unfortunately, Sandra is unable to take on this commission at this time. We encourage you to reach out again in the future.";
            default -> "There has been an update to your commission request.";
        };
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">Commission Update — %s</h2>
                  <p>Hi %s,</p>
                  <p><strong>Reference:</strong> #%s</p>
                  <p>%s</p>
                  <br>
                  <p style="color: #6b4c2a;">— Sandra Armstrong<br>Sandra Armstrong · Calgary, AB</p>
                </body>
                </html>
                """.formatted(
                fmt(commission.getStatus()),
                fmt(commission.getFirstName()),
                commission.getId(),
                statusMessage
        );
    }

    /** Escape %% for String.formatted so user text with % does not throw. */
    private static String fmt(Object value) {
        if (value == null) return "";
        return String.valueOf(value).replace("%", "%%");
    }
}
