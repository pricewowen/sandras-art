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
            log.info("[EMAIL STUB] Welcome email to {} disabled", toEmail);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sandra Armstrong");
            helper.setTo(toEmail);
            helper.setSubject("Welcome to Sandra Armstrong");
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
            log.info("[EMAIL STUB] Commission received email to {} disabled", toEmail);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sandra Armstrong");
            helper.setTo(toEmail);
            helper.setSubject("We received your commission request (Sandra Armstrong)");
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
            log.info("[EMAIL STUB] Commission reply email to {} disabled", toEmail);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sandra Armstrong");
            helper.setTo(toEmail);
            helper.setSubject("Update on your commission request (Sandra Armstrong)");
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
            log.info("[EMAIL STUB] Commission status email to {} disabled", toEmail);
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

    /** Signup verification link. Must succeed before first login. */
    public void sendSignupVerificationEmail(String toEmail, String firstName, String verifyToken) {
        sendSignupVerificationEmail(toEmail, firstName, verifyToken, false);
    }

    /**
     * @param resent when true, subject/body differ so Gmail does not hide the message as
     *               "trimmed content" in the same thread as the original signup email.
     */
    public void sendSignupVerificationEmail(
            String toEmail, String firstName, String verifyToken, boolean resent) {
        if (!emailEnabled) {
            log.info("[EMAIL STUB] Signup verification to {} disabled (resent={})", toEmail, resent);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sandra Armstrong");
            helper.setTo(toEmail);
            helper.setSubject(resent
                    ? "New verification link for Sandra Armstrong"
                    : "Verify your Sandra Armstrong email");
            helper.setText(buildSignupVerificationHtml(firstName, verifyToken, resent), true);
            mailSender.send(message);
            log.info("[EMAIL] Signup verification sent to {} (resent={})", toEmail, resent);
        } catch (Exception e) {
            log.error("[EMAIL] Failed to send signup verification to {}: {}", toEmail, e.getMessage());
        }
    }

    // Sends a password reset email with a reset token link
    public void sendPasswordResetEmail(String toEmail, String firstName, String resetToken) {
        if (!emailEnabled) {
            log.info("[EMAIL STUB] Password reset email to {} disabled", toEmail);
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

    /** Confirm link to the proposed new email address. */
    public void sendEmailChangeConfirmEmail(String toEmail, String firstName, String confirmToken) {
        if (!emailEnabled) {
            log.info("[EMAIL STUB] Email-change confirm to {} disabled", toEmail);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sandra Armstrong");
            helper.setTo(toEmail);
            helper.setSubject("Confirm your new Sandra Armstrong email");
            helper.setText(buildEmailChangeConfirmHtml(firstName, confirmToken), true);
            mailSender.send(message);
            log.info("[EMAIL] Email-change confirm sent to {}", toEmail);
        } catch (Exception e) {
            log.error("[EMAIL] Failed to send email-change confirm to {}: {}", toEmail, e.getMessage());
        }
    }

    /** Security notice to the previous email after a successful change. */
    public void sendEmailChangeNotifyOldEmail(String toEmail, String firstName, String newEmail) {
        if (!emailEnabled) {
            log.info("[EMAIL STUB] Email-change notify to {} disabled", toEmail);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sandra Armstrong");
            helper.setTo(toEmail);
            helper.setSubject("Your Sandra Armstrong sign-in email was changed");
            helper.setText(buildEmailChangeNotifyHtml(firstName, newEmail), true);
            mailSender.send(message);
            log.info("[EMAIL] Email-change notify sent to {}", toEmail);
        } catch (Exception e) {
            log.error("[EMAIL] Failed to send email-change notify to {}: {}", toEmail, e.getMessage());
        }
    }

    // Returns subject line based on commission status
    private String getStatusSubject(String status) {
        return switch (status) {
            case "Accepted" -> "Commission update: Accepted (Sandra Armstrong)";
            case "Expired" -> "Commission update: Expired (Sandra Armstrong)";
            default -> "Commission update: " + status + " (Sandra Armstrong)";
        };
    }

    // Builds HTML body for welcome email
    private String buildWelcomeHtml(String firstName) {
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">Welcome to Sandra Armstrong, %s</h2>
                  <p>Your account is ready. Follow commission requests, view shop orders, and save details for later.</p>
                  <div style="text-align: center; margin: 32px 0;">
                    <a href="%s"
                       style="background: #6b4c2a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-family: Georgia, serif;">
                      Visit the studio site
                    </a>
                  </div>
                  <p style="color: #888; font-size: 14px;">This message is automated. Replies are not monitored. For help, visit the <a href="%s/contact" style="color: #6b4c2a;">Contact page</a>.</p>
                  <br>
                  <p style="color: #6b4c2a;">Sandra Armstrong · Calgary, AB</p>
                </body>
                </html>
                """.formatted(fmt(firstName), frontendBaseUrl, frontendBaseUrl);
    }

    private String buildSignupVerificationHtml(String firstName, String verifyToken, boolean resent) {
        String intro = resent
                ? "Here is a new link to verify your email and finish activating your account."
                : "Confirm your email to finish creating your Sandra Armstrong account.";
        String heading = resent ? "Your new verification link" : "Verify your email";
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">%s</h2>
                  <p>Hi %s,</p>
                  <p>%s</p>
                  <div style="text-align: center; margin: 32px 0;">
                    <a href="%s/verify-email?token=%s"
                       style="background: #6b4c2a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-family: Georgia, serif;">
                      Verify my email
                    </a>
                  </div>
                  <p style="color: #888; font-size: 14px;">This link expires in 1 hour. If you did not create an account, ignore this email.</p>
                  <p style="color: #888; font-size: 14px;">This message is automated. Replies are not monitored. For help, visit the <a href="%s/contact" style="color: #6b4c2a;">Contact page</a>.</p>
                  <br>
                  <p style="color: #6b4c2a;">Sandra Armstrong · Calgary, AB</p>
                </body>
                </html>
                """.formatted(heading, fmt(firstName), intro, frontendBaseUrl, verifyToken, frontendBaseUrl);
    }

    // Builds HTML body for commission received email
    private String buildCommissionReceivedHtml(String firstName, String pieceType, String commissionId) {
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">We received your commission request</h2>
                  <p>Hi %s,</p>
                  <p>We received your brief for a <strong>%s</strong>. Sandra will review it within a few business days.</p>
                  <p><strong>Reference:</strong> #%s</p>
                  <p style="color: #888; font-size: 14px;">This message is automated. Replies are not monitored. For help, visit the <a href="%s/contact" style="color: #6b4c2a;">Contact page</a>.</p>
                  <br>
                  <p style="color: #6b4c2a;">Sandra Armstrong · Calgary, AB</p>
                </body>
                </html>
                """.formatted(fmt(firstName), fmt(pieceType), fmt(commissionId), frontendBaseUrl);
    }

    // Builds HTML body for commission reply email
    private String buildCommissionReplyHtml(String firstName, String adminReply, String commissionId) {
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">Update on your commission request</h2>
                  <p>Hi %s,</p>
                  <p><strong>Reference:</strong> #%s</p>
                  <div style="background: #f9f5f0; padding: 16px; border-left: 4px solid #6b4c2a; margin: 16px 0;">
                    <p>%s</p>
                  </div>
                  <p style="color: #888; font-size: 14px;">This message is automated. Replies are not monitored. For help, visit the <a href="%s/contact" style="color: #6b4c2a;">Contact page</a> and include your reference number.</p>
                  <br>
                  <p style="color: #6b4c2a;">Sandra Armstrong · Calgary, AB</p>
                </body>
                </html>
                """.formatted(fmt(firstName), fmt(commissionId), fmt(adminReply), frontendBaseUrl);
    }

    // Builds HTML body for commission status update email
    private String buildCommissionStatusHtml(String firstName, String status, String commissionId) {
        String message = switch (status) {
            case "Accepted" -> "Your commission request has been accepted. Sandra will share next steps and payment details.";
            case "Expired", "Closed" -> "Your commission request cannot be taken on at this time. You may submit a new request later.";
            default -> "There has been an update to your commission request.";
        };
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">Commission update: %s</h2>
                  <p>Hi %s,</p>
                  <p><strong>Reference:</strong> #%s</p>
                  <p>%s</p>
                  <p style="color: #888; font-size: 14px;">This message is automated. Replies are not monitored. For help, visit the <a href="%s/contact" style="color: #6b4c2a;">Contact page</a>.</p>
                  <br>
                  <p style="color: #6b4c2a;">Sandra Armstrong · Calgary, AB</p>
                </body>
                </html>
                """.formatted(fmt(status), fmt(firstName), fmt(commissionId), message, frontendBaseUrl);
    }

    // Builds HTML body for password reset email
    private String buildPasswordResetHtml(String firstName, String resetToken) {
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">Reset your password</h2>
                  <p>Hi %s,</p>
                  <p>We received a request to reset your Sandra Armstrong password. Use the button below to choose a new one.</p>
                  <div style="text-align: center; margin: 32px 0;">
                    <a href="%s/reset-password?token=%s"
                       style="background: #6b4c2a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-family: Georgia, serif;">
                      Choose a new password
                    </a>
                  </div>
                  <p style="color: #888; font-size: 14px;">This link expires in 1 hour. If you did not ask for a reset, ignore this email. Your password stays the same.</p>
                  <p style="color: #888; font-size: 14px;">This message is automated. Replies are not monitored. For help, visit the <a href="%s/contact" style="color: #6b4c2a;">Contact page</a>.</p>
                  <br>
                  <p style="color: #6b4c2a;">Sandra Armstrong · Calgary, AB</p>
                </body>
                </html>
                """.formatted(fmt(firstName), frontendBaseUrl, resetToken, frontendBaseUrl);
    }

    private String buildEmailChangeConfirmHtml(String firstName, String confirmToken) {
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">Confirm your new email</h2>
                  <p>Hi %s,</p>
                  <p>Confirm this address as your Sandra Armstrong sign-in email.</p>
                  <div style="text-align: center; margin: 32px 0;">
                    <a href="%s/confirm-email-change?token=%s"
                       style="background: #6b4c2a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-family: Georgia, serif;">
                      Confirm email change
                    </a>
                  </div>
                  <p style="color: #888; font-size: 14px;">This link expires in 1 hour. If you did not request this change, ignore this email. Your current sign-in email stays the same.</p>
                  <p style="color: #888; font-size: 14px;">This message is automated. Replies are not monitored. For help, visit the <a href="%s/contact" style="color: #6b4c2a;">Contact page</a>.</p>
                  <br>
                  <p style="color: #6b4c2a;">Sandra Armstrong · Calgary, AB</p>
                </body>
                </html>
                """.formatted(fmt(firstName), frontendBaseUrl, confirmToken, frontendBaseUrl);
    }

    private String buildEmailChangeNotifyHtml(String firstName, String newEmail) {
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">Your sign-in email was changed</h2>
                  <p>Hi %s,</p>
                  <p>Your Sandra Armstrong sign-in email is now <strong>%s</strong>.</p>
                  <p>If you made this change, no action is needed. If you did not, visit the <a href="%s/contact" style="color: #6b4c2a;">Contact page</a> right away.</p>
                  <p style="color: #888; font-size: 14px;">This message is automated. Replies are not monitored. For help, visit the <a href="%s/contact" style="color: #6b4c2a;">Contact page</a>.</p>
                  <br>
                  <p style="color: #6b4c2a;">Sandra Armstrong · Calgary, AB</p>
                </body>
                </html>
                """.formatted(fmt(firstName), fmt(newEmail), frontendBaseUrl, frontendBaseUrl);
    }

    /** Escape %% for String.formatted so user text with % does not throw. */
    private static String fmt(String value) {
        if (value == null) return "";
        return value.replace("%", "%%");
    }
}