package com.sandrasart.authservice.notification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;

// Sends transactional auth emails via Gmail SMTP
@Service
public class EmailNotificationService {

    private static final Logger log = LoggerFactory.getLogger(EmailNotificationService.class);

    // Spring JavaMailSender from application properties
    private final JavaMailSender mailSender;
    // From address, usually spring.mail.username
    private final String fromEmail;
    // When false, logs stub instead of sending real mail
    private final boolean emailEnabled;
    // Base URL for verify, reset, and confirm links in HTML bodies
    private final String frontendBaseUrl;

    // Strips trailing slash from frontend base URL for link building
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

    // Sent after first successful signup email verify
    public void sendWelcomeEmail(String toEmail, String firstName) {
        if (!emailEnabled) {
            log.info("[EMAIL STUB] Welcome email to {} disabled", toEmail);
            return;
        }
        try {
            // HTML MIME message with studio branding
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sandra Armstrong");
            helper.setTo(toEmail);
            helper.setSubject("Welcome");
            helper.setText(buildWelcomeHtml(firstName), true);
            mailSender.send(message);
            log.info("[EMAIL] Welcome email sent to {}", toEmail);
        } catch (Exception e) {
            log.error("[EMAIL] Failed to send welcome email to {}: {}", toEmail, e.getMessage());
        }
    }

    // Commission workflow email, not part of core auth but same mail service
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
            helper.setSubject("We received your commission request");
            helper.setText(buildCommissionReceivedHtml(firstName, pieceType, commissionId), true);
            mailSender.send(message);
            log.info("[EMAIL] Commission received email sent to {}", toEmail);
        } catch (Exception e) {
            log.error("[EMAIL] Failed to send commission received email to {}: {}", toEmail, e.getMessage());
        }
    }

    // Admin reply notification for commission thread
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
            helper.setSubject("Update on your commission request");
            helper.setText(buildCommissionReplyHtml(firstName, adminReply, commissionId), true);
            mailSender.send(message);
            log.info("[EMAIL] Commission reply email sent to {}", toEmail);
        } catch (Exception e) {
            log.error("[EMAIL] Failed to send commission reply email to {}: {}", toEmail, e.getMessage());
        }
    }

    // Commission status change email for Accepted or Expired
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

    // Signup verification link, customer must click before first login
    public void sendSignupVerificationEmail(String toEmail, String firstName, String verifyToken) {
        sendSignupVerificationEmail(toEmail, firstName, verifyToken, false);
    }

    // resent true uses different subject so Gmail does not hide message in same thread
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
                    ? "New verification link"
                    : "Verify your email");
            helper.setText(buildSignupVerificationHtml(firstName, verifyToken, resent), true);
            mailSender.send(message);
            log.info("[EMAIL] Signup verification sent to {} (resent={})", toEmail, resent);
        } catch (Exception e) {
            log.error("[EMAIL] Failed to send signup verification to {}: {}", toEmail, e.getMessage());
        }
    }

    // Forgot-password email with link to /reset-password?token=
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
            helper.setSubject("Reset your password");
            helper.setText(buildPasswordResetHtml(firstName, resetToken), true);
            mailSender.send(message);
            log.info("[EMAIL] Password reset email sent to {}", toEmail);
        } catch (Exception e) {
            log.error("[EMAIL] Failed to send password reset email to {}: {}", toEmail, e.getMessage());
        }
    }

    // Confirm link mailed to proposed new email address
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
            helper.setSubject("Confirm your new email");
            helper.setText(buildEmailChangeConfirmHtml(firstName, confirmToken), true);
            mailSender.send(message);
            log.info("[EMAIL] Email-change confirm sent to {}", toEmail);
        } catch (Exception e) {
            log.error("[EMAIL] Failed to send email-change confirm to {}: {}", toEmail, e.getMessage());
        }
    }

    // Security notice to old inbox after email change succeeds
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
            helper.setSubject("Your email was changed");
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
            case "Accepted" -> "Commission update: Accepted";
            case "Expired" -> "Commission update: Expired";
            default -> "Commission update: " + status;
        };
    }

    // Builds HTML body for welcome email
    private String buildWelcomeHtml(String firstName) {
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">Welcome, %s</h2>
                  <p>Your account is ready. Follow commission requests, view shop orders, and save details for later.</p>
                  <div style="text-align: center; margin: 32px 0;">
                    <a href="%s"
                       style="background: #6b4c2a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-family: Georgia, serif;">
                      Visit the studio site
                    </a>
                  </div>
                  <p style="color: #888; font-size: 14px;">This message is automated. Replies are not monitored. For help, visit the <a href="%s/contact" style="color: #6b4c2a;">Contact page</a>.</p>
                  <br>
                  <p>Thanks,<br>
                  Sandra</p>
                </body>
                </html>
                """.formatted(fmt(firstName), frontendBaseUrl, frontendBaseUrl);
    }

    // Builds HTML for verify-email link with one hour expiry note
    private String buildSignupVerificationHtml(String firstName, String verifyToken, boolean resent) {
        String intro = resent
                ? "Here is a new link to verify your email and finish activating your account."
                : "Confirm your email to finish creating your account.";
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
                  <p>Thanks,<br>
                  Sandra</p>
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
                  <p>We received your brief for a <strong>%s</strong>. I will review it within a few business days.</p>
                  <p><strong>Reference:</strong> #%s</p>
                  <p style="color: #888; font-size: 14px;">This message is automated. Replies are not monitored. For help, visit the <a href="%s/contact" style="color: #6b4c2a;">Contact page</a>.</p>
                  <br>
                  <p>Thanks,<br>
                  Sandra</p>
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
                  <p>Thanks,<br>
                  Sandra</p>
                </body>
                </html>
                """.formatted(fmt(firstName), fmt(commissionId), fmt(adminReply), frontendBaseUrl);
    }

    // Builds HTML body for commission status update email
    private String buildCommissionStatusHtml(String firstName, String status, String commissionId) {
        // Generic message when status is not Accepted or Expired
        String message = switch (status) {
            case "Accepted" -> "Your commission request has been accepted. I will share next steps and payment details.";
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
                  <p>Thanks,<br>
                  Sandra</p>
                </body>
                </html>
                """.formatted(fmt(status), fmt(firstName), fmt(commissionId), message, frontendBaseUrl);
    }

    // Builds HTML for reset-password link with one hour expiry note
    private String buildPasswordResetHtml(String firstName, String resetToken) {
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">Reset your password</h2>
                  <p>Hi %s,</p>
                  <p>We received a request to reset your password. Use the button below to choose a new one.</p>
                  <div style="text-align: center; margin: 32px 0;">
                    <a href="%s/reset-password?token=%s"
                       style="background: #6b4c2a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-family: Georgia, serif;">
                      Choose a new password
                    </a>
                  </div>
                  <p style="color: #888; font-size: 14px;">This link expires in 1 hour. If you did not ask for a reset, ignore this email. Your password stays the same.</p>
                  <p style="color: #888; font-size: 14px;">This message is automated. Replies are not monitored. For help, visit the <a href="%s/contact" style="color: #6b4c2a;">Contact page</a>.</p>
                  <br>
                  <p>Thanks,<br>
                  Sandra</p>
                </body>
                </html>
                """.formatted(fmt(firstName), frontendBaseUrl, resetToken, frontendBaseUrl);
    }

    // Builds HTML for confirm-email-change link to new inbox
    private String buildEmailChangeConfirmHtml(String firstName, String confirmToken) {
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">Confirm your new email</h2>
                  <p>Hi %s,</p>
                  <p>Confirm this address as your new email.</p>
                  <div style="text-align: center; margin: 32px 0;">
                    <a href="%s/confirm-email-change?token=%s"
                       style="background: #6b4c2a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-family: Georgia, serif;">
                      Confirm email change
                    </a>
                  </div>
                  <p style="color: #888; font-size: 14px;">This link expires in 1 hour. If you did not request this change, ignore this email. Your current email stays the same.</p>
                  <p style="color: #888; font-size: 14px;">This message is automated. Replies are not monitored. For help, visit the <a href="%s/contact" style="color: #6b4c2a;">Contact page</a>.</p>
                  <br>
                  <p>Thanks,<br>
                  Sandra</p>
                </body>
                </html>
                """.formatted(fmt(firstName), frontendBaseUrl, confirmToken, frontendBaseUrl);
    }

    // Builds HTML warning that account email was changed
    private String buildEmailChangeNotifyHtml(String firstName, String newEmail) {
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">Your email was changed</h2>
                  <p>Hi %s,</p>
                  <p>Your email is now <strong>%s</strong>.</p>
                  <p>If you made this change, no action is needed. If you did not, visit the <a href="%s/contact" style="color: #6b4c2a;">Contact page</a> right away.</p>
                  <p style="color: #888; font-size: 14px;">This message is automated. Replies are not monitored. For help, visit the <a href="%s/contact" style="color: #6b4c2a;">Contact page</a>.</p>
                  <br>
                  <p>Thanks,<br>
                  Sandra</p>
                </body>
                </html>
                """.formatted(fmt(firstName), fmt(newEmail), frontendBaseUrl, frontendBaseUrl);
    }

    // Escapes percent signs so user names with % do not break String.formatted
    private static String fmt(String value) {
        if (value == null) return "";
        return value.replace("%", "%%");
    }
}