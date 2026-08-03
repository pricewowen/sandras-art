-- V26: Remove unverified customer accounts from Playwright registration (e2e-crud CUST-01).
-- Tokens cascade via email_verification_tokens / password_reset_tokens ON DELETE CASCADE.
-- Narrow email pattern only — do not match seeded *@example.com demo accounts.

DELETE FROM customer
WHERE email ~ '^user_[0-9]+@example\.com$';
