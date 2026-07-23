package com.sandrasart.authservice.notification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;

// Service for sending transactional emails via Gmail SMTP
@Service
public class EmailNotificationService {

    private static final Logger log = LoggerFactory.getLogger(EmailNotificationService.class);

    private final JavaMailSender mailSender;
    private final String fromEmail;
    private final boolean emailEnabled;
    private final String frontendBaseUrl;

    // Injects mail sender, from address, enabled flag, and frontend base URL for reset links
    public EmailNotificationService(JavaMailSender mailSender,
                                    @Value("${spring.mail.username}") String fromEmail,
                                    @Value("${app.email.enabled:true}") boolean emailEnabled,
                                    @Value("${app.frontend.base-url:http://localhost:3000}") String frontendBaseUrl) {
        this.mailSender = mailSender;
        this.fromEmail = fromEmail;
        this.emailEnabled = emailEnabled;
        this.frontendBaseUrl = frontendBaseUrl.endsWith("/")
                ? frontendBaseUrl.substring(0, frontendBaseUrl.length() - 1)
                : frontendBaseUrl;
    }

    // Sends a welcome email to a newly registered customer
    public void sendWelcomeEmail(String toEmail, String firstName) {
        if (!emailEnabled) {
            log.info("[EMAIL STUB] Welcome email to {} — disabled", toEmail);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sandra Armstrong");
            helper.setTo(toEmail);
            helper.setSubject("Welcome — Sandra Armstrong");
            helper.setText(buildWelcomeHtml(firstName), true);
            mailSender.send(message);
            log.info("[EMAIL] Welcome email sent to {}", toEmail);
        } catch (Exception e) {
            log.error("[EMAIL] Failed to send welcome email to {}: {}", toEmail, e.getMessage());
        }
    }

    // Sends a commission received confirmation email to the customer
    public void sendCommissionReceivedEmail(String toEmail, String firstName, String pieceType, String commissionId) {
        if (!emailEnabled) {
            log.info("[EMAIL STUB] Commission received email to {} — disabled", toEmail);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sandra Armstrong");
            helper.setTo(toEmail);
            helper.setSubject("We received your commission request — Sandra Armstrong");
            helper.setText(buildCommissionReceivedHtml(firstName, pieceType, commissionId), true);
            mailSender.send(message);
            log.info("[EMAIL] Commission received email sent to {}", toEmail);
        } catch (Exception e) {
            log.error("[EMAIL] Failed to send commission received email to {}: {}", toEmail, e.getMessage());
        }
    }

    // Sends a notification email when admin replies to a commission
    public void sendCommissionReplyEmail(String toEmail, String firstName, String adminReply, String commissionId) {
        if (!emailEnabled) {
            log.info("[EMAIL STUB] Commission reply email to {} — disabled", toEmail);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sandra Armstrong");
            helper.setTo(toEmail);
            helper.setSubject("Sandra has replied to your commission — Sandra Armstrong");
            helper.setText(buildCommissionReplyHtml(firstName, adminReply, commissionId), true);
            mailSender.send(message);
            log.info("[EMAIL] Commission reply email sent to {}", toEmail);
        } catch (Exception e) {
            log.error("[EMAIL] Failed to send commission reply email to {}: {}", toEmail, e.getMessage());
        }
    }

    // Sends a commission status update email (Accepted or Expired)
    public void sendCommissionStatusEmail(String toEmail, String firstName, String status, String commissionId) {
        if (!emailEnabled) {
            log.info("[EMAIL STUB] Commission status email to {} — disabled", toEmail);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sandra Armstrong");
            helper.setTo(toEmail);
            helper.setSubject(getStatusSubject(status));
            helper.setText(buildCommissionStatusHtml(firstName, status, commissionId), true);
            mailSender.send(message);
            log.info("[EMAIL] Commission status ({}) email sent to {}", status, toEmail);
        } catch (Exception e) {
            log.error("[EMAIL] Failed to send commission status email to {}: {}", toEmail, e.getMessage());
        }
    }

    // Sends a password reset email with a reset token link
    public void sendPasswordResetEmail(String toEmail, String firstName, String resetToken) {
        if (!emailEnabled) {
            log.info("[EMAIL STUB] Password reset email to {} — disabled", toEmail);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sandra Armstrong");
            helper.setTo(toEmail);
            helper.setSubject("Reset your Sandra Armstrong password");
            helper.setText(buildPasswordResetHtml(firstName, resetToken), true);
            mailSender.send(message);
            log.info("[EMAIL] Password reset email sent to {}", toEmail);
        } catch (Exception e) {
            log.error("[EMAIL] Failed to send password reset email to {}: {}", toEmail, e.getMessage());
        }
    }

    // Returns subject line based on commission status
    private String getStatusSubject(String status) {
        return switch (status) {
            case "Accepted" -> "Great news — your commission has been accepted! — Sandra Armstrong";
            case "Expired" -> "Update on your commission request — Sandra Armstrong";
            default -> "Update on your commission — Sandra Armstrong";
        };
    }

    // Builds HTML body for welcome email
    private String buildWelcomeHtml(String firstName) {
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">Welcome to Sandra Armstrong, %s!</h2>
                  <p>Thank you for creating an account. You can now browse our portfolio of handcrafted wood mosaic art and commission a custom piece.</p>
                  <p>If you have any questions, simply reply to this email or <a href="https://sandras-art-dev-frontend-f6cydma5gagubgbf.canadacentral-01.azurewebsites.net" style="color: #6b4c2a;">visit our website</a>.</p>
                  <br>
                  <p style="color: #6b4c2a;">— Sandra Armstrong<br>Sandra Armstrong · Calgary, AB</p>
                </body>
                </html>
                """.formatted(fmt(firstName));
    }

    // Builds HTML body for commission received email
    private String buildCommissionReceivedHtml(String firstName, String pieceType, String commissionId) {
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">Thank you for your commission request, %s!</h2>
                  <p>We have received your request for a <strong>%s</strong>. Sandra will review your request and get back to you within 2–3 business days.</p>
                  <p><strong>Reference:</strong> #%s</p>
                  <p>In the meantime, feel free to browse our portfolio for inspiration.</p>
                  <br>
                  <p style="color: #6b4c2a;">— Sandra Armstrong<br>Sandra Armstrong · Calgary, AB</p>
                </body>
                </html>
                """.formatted(fmt(firstName), fmt(pieceType), fmt(commissionId));
    }

    // Builds HTML body for commission reply email
    private String buildCommissionReplyHtml(String firstName, String adminReply, String commissionId) {
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">Sandra has replied to your commission, %s</h2>
                  <p><strong>Reference:</strong> #%s</p>
                  <div style="background: #f9f5f0; padding: 16px; border-left: 4px solid #6b4c2a; margin: 16px 0;">
                    <p>%s</p>
                  </div>
                  <p>If you have questions or would like to discuss further, simply reply to this email.</p>
                  <br>
                  <p style="color: #6b4c2a;">— Sandra Armstrong<br>Sandra Armstrong · Calgary, AB</p>
                </body>
                </html>
                """.formatted(fmt(firstName), fmt(commissionId), fmt(adminReply));
    }

    // Builds HTML body for commission status update email
    private String buildCommissionStatusHtml(String firstName, String status, String commissionId) {
        String message = switch (status) {
            case "Accepted" -> "Sandra has reviewed your commission request and is excited to work with you! She will be in touch shortly to discuss the next steps and payment details.";
            case "Expired" -> "Thank you for your interest in a custom piece. Unfortunately, Sandra is unable to take on this commission at this time. We encourage you to reach out again in the future.";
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
                """.formatted(fmt(status), fmt(firstName), fmt(commissionId), message);
    }

    // Builds HTML body for password reset email
    private String buildPasswordResetHtml(String firstName, String resetToken) {
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">Password Reset Request</h2>
                  <p>Hi %s,</p>
                  <p>We received a request to reset your Sandra Armstrong password. Click the button below to reset it:</p>
                  <div style="text-align: center; margin: 32px 0;">
                    <a href="%s/reset-password?token=%s"
                       style="background: #6b4c2a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-family: Georgia, serif;">
                      Reset My Password
                    </a>
                  </div>
                  <p style="color: #888; font-size: 14px;">This link expires in 1 hour. If you did not request a password reset, please ignore this email — your account is safe.</p>
                  <br>
                  <p style="color: #6b4c2a;">— Sandra Armstrong<br>Sandra Armstrong · Calgary, AB</p>
                </body>
                </html>
                """.formatted(fmt(firstName), frontendBaseUrl, resetToken);
    }

    /** Escape %% for String.formatted so user text with % does not throw. */
    private static String fmt(String value) {
        if (value == null) return "";
        return value.replace("%", "%%");
    }
}