package com.sandrasart.orderservice.notification;

import com.sandrasart.orderservice.entity.ShopOrder;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;

// Gmail SMTP notifications for shop order events
@Component
public class GmailNotificationAdapter implements NotificationPort {

    private static final Logger log = LoggerFactory.getLogger(GmailNotificationAdapter.class);
    private static final String STUDIO_CONTACT_EMAIL = "hello@sandraarmstrong.com";

    private final JavaMailSender mailSender;
    private final String fromEmail;
    private final String frontendBaseUrl;

    public GmailNotificationAdapter(
            JavaMailSender mailSender,
            @Value("${spring.mail.username}") String fromEmail,
            @Value("${app.frontend.base-url:http://localhost:3000}") String frontendBaseUrl) {
        this.mailSender = mailSender;
        this.fromEmail = fromEmail;
        this.frontendBaseUrl = frontendBaseUrl.endsWith("/")
                ? frontendBaseUrl.substring(0, frontendBaseUrl.length() - 1)
                : frontendBaseUrl;
    }

    @Override
    public void notifyCustomerOrderCreated(ShopOrder order) {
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
            log.error("[EMAIL] Failed to send order confirmation for {}: {}", ref(order), e.getMessage());
        }
    }

    private String buildOrderCreatedHtml(ShopOrder order) {
        String amount = order.getTotalAmount() != null
                ? "$" + order.getTotalAmount().toPlainString() + " CAD"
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

    private String guestAccessUrl(ShopOrder order) {
        String token = order.getAccessToken();
        if (token == null || token.isBlank()) {
            return frontendBaseUrl + "/contact";
        }
        return frontendBaseUrl + "/order/access/" + token;
    }

    private static String ref(ShopOrder order) {
        if (order.getPublicCode() != null && !order.getPublicCode().isBlank()) {
            return order.getPublicCode();
        }
        return order.getId() == null ? "" : String.valueOf(order.getId());
    }

    private static String fmt(Object value) {
        if (value == null) return "";
        return String.valueOf(value).replace("%", "%%");
    }
}
