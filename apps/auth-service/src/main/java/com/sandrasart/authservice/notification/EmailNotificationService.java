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
            helper.setFrom(fromEmail, "Sandra's Art");
            helper.setTo(toEmail);
            helper.setSubject("Welcome to Sandra's Art");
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
            helper.setFrom(fromEmail, "Sandra's Art");
            helper.setTo(toEmail);
            helper.setSubject("We received your commission request — Sandra's Art");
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
            helper.setFrom(fromEmail, "Sandra's Art");
            helper.setTo(toEmail);
            helper.setSubject("Sandra has replied to your commission — Sandra's Art");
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
            helper.setFrom(fromEmail, "Sandra's Art");
            helper.setTo(toEmail);
            helper.setSubject(getStatusSubject(status));
            helper.setText(buildCommissionStatusHtml(firstName, status, commissionId), true);
            mailSender.send(message);
            log.info("[EMAIL] Commission status ({}) email sent to {}", status, toEmail);
        } catch (Exception e) {
            log.error("[EMAIL] Failed to send commission status email to {}: {}", toEmail, e.getMessage());
        }
    }

    /** Signup verification link — must succeed before first login. */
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
            log.info("[EMAIL STUB] Signup verification to {} — disabled (resent={})", toEmail, resent);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sandra's Art");
            helper.setTo(toEmail);
            helper.setSubject(resent
                    ? "New verification link for Sandra's Art"
                    : "Verify your Sandra's Art email");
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
            log.info("[EMAIL STUB] Password reset email to {} — disabled", toEmail);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sandra's Art");
            helper.setTo(toEmail);
            helper.setSubject("Reset your Sandra's Art password");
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
            log.info("[EMAIL STUB] Email-change confirm to {} — disabled", toEmail);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sandra's Art");
            helper.setTo(toEmail);
            helper.setSubject("Confirm your new Sandra's Art email");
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
            log.info("[EMAIL STUB] Email-change notify to {} — disabled", toEmail);
            return;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, "Sandra's Art");
            helper.setTo(toEmail);
            helper.setSubject("Your Sandra's Art sign-in email was changed");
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
            case "Accepted" -> "Great news — your commission has been accepted! — Sandra's Art";
            case "Expired" -> "Update on your commission request — Sandra's Art";
            default -> "Update on your commission — Sandra's Art";
        };
    }

    // Builds HTML body for welcome email
    private String buildWelcomeHtml(String firstName) {
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">Welcome to Sandra's Art, %s!</h2>
                  <p>Thank you for creating an account. You can now browse our portfolio of handcrafted wood mosaic art and commission a custom piece.</p>
                  <p>If you have any questions, simply reply to this email or <a href="https://sandras-art-dev-frontend-f6cydma5gagubgbf.canadacentral-01.azurewebsites.net" style="color: #6b4c2a;">visit our website</a>.</p>
                  <br>
                  <p style="color: #6b4c2a;">— Sandra Armstrong<br>Sandra's Art · Calgary, AB</p>
                </body>
                </html>
                """.formatted(fmt(firstName));
    }

    private String buildSignupVerificationHtml(String firstName, String verifyToken, boolean resent) {
        String intro = resent
                ? "You asked for a new verification link. Click the button below to verify your email and activate your account:"
                : "Thanks for signing up for Sandra's Art. Click the button below to verify your email and activate your account:";
        String heading = resent ? "New verification link" : "Verify your email";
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
                  <p style="color: #888; font-size: 14px;">This link expires in 1 hour. If you did not create an account, you can ignore this email.</p>
                  <br>
                  <p style="color: #6b4c2a;">— Sandra Armstrong<br>Sandra's Art · Calgary, AB</p>
                </body>
                </html>
                """.formatted(heading, fmt(firstName), intro, frontendBaseUrl, verifyToken);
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
                  <p style="color: #6b4c2a;">— Sandra Armstrong<br>Sandra's Art · Calgary, AB</p>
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
                  <p style="color: #6b4c2a;">— Sandra Armstrong<br>Sandra's Art · Calgary, AB</p>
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
                  <p style="color: #6b4c2a;">— Sandra Armstrong<br>Sandra's Art · Calgary, AB</p>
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
                  <p>We received a request to reset your Sandra's Art password. Click the button below to reset it:</p>
                  <div style="text-align: center; margin: 32px 0;">
                    <a href="%s/reset-password?token=%s"
                       style="background: #6b4c2a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-family: Georgia, serif;">
                      Reset My Password
                    </a>
                  </div>
                  <p style="color: #888; font-size: 14px;">This link expires in 1 hour. If you did not request a password reset, please ignore this email — your account is safe.</p>
                  <br>
                  <p style="color: #6b4c2a;">— Sandra Armstrong<br>Sandra's Art · Calgary, AB</p>
                </body>
                </html>
                """.formatted(fmt(firstName), frontendBaseUrl, resetToken);
    }

    private String buildEmailChangeConfirmHtml(String firstName, String confirmToken) {
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">Confirm your new email</h2>
                  <p>Hi %s,</p>
                  <p>We received a request to use this address as your Sandra's Art sign-in email. Click the button below to confirm:</p>
                  <div style="text-align: center; margin: 32px 0;">
                    <a href="%s/confirm-email-change?token=%s"
                       style="background: #6b4c2a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-family: Georgia, serif;">
                      Confirm email change
                    </a>
                  </div>
                  <p style="color: #888; font-size: 14px;">This link expires in 1 hour. If you did not request this change, you can ignore this email — your current sign-in email stays the same.</p>
                  <br>
                  <p style="color: #6b4c2a;">— Sandra Armstrong<br>Sandra's Art · Calgary, AB</p>
                </body>
                </html>
                """.formatted(fmt(firstName), frontendBaseUrl, confirmToken);
    }

    private String buildEmailChangeNotifyHtml(String firstName, String newEmail) {
        return """
                <html>
                <body style="font-family: Georgia, serif; color: #2c2c2c; max-width: 600px; margin: auto; padding: 32px;">
                  <h2 style="color: #6b4c2a;">Sign-in email changed</h2>
                  <p>Hi %s,</p>
                  <p>Your Sandra's Art sign-in email was changed to <strong>%s</strong>.</p>
                  <p>If you made this change, no further action is needed. If you did not, please contact us right away so we can help secure your account.</p>
                  <br>
                  <p style="color: #6b4c2a;">— Sandra Armstrong<br>Sandra's Art · Calgary, AB</p>
                </body>
                </html>
                """.formatted(fmt(firstName), fmt(newEmail));
    }

    /** Escape %% for String.formatted so user text with % does not throw. */
    private static String fmt(String value) {
        if (value == null) return "";
        return value.replace("%", "%%");
    }
}