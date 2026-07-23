"""Improved-copy overrides for non-story inventory prefixes.

Caller keeps Current as Improved for any ID omitted here.
Only IDs that should change (or whose existing Improved is wrong) belong here.
"""

OVERRIDES = {
    # -------------------------------------------------------------------------
    # CUST-COMM — form labels, hints, placeholders, options, success
    # -------------------------------------------------------------------------
    "CUST-COMM-005": "Name, email, and how to reach you.",
    "CUST-COMM-015": "Province or territory",
    "CUST-COMM-030": "Must-haves and avoid",
    "CUST-COMM-032": "Commission progress",
    "CUST-COMM-034": "Optional. Use phone for updates if you prefer.",
    "CUST-COMM-041": "Optional. Your budget helps guide options in range.",
    "CUST-COMM-043": "Optional. Materials, colours, or details to include or avoid.",
    "CUST-COMM-048": "Select a province or territory",
    "CUST-COMM-050": "For example, bench, shelf, or custom furniture",
    "CUST-COMM-058": "For example, warm wood tones and a calm feel for the living room",
    "CUST-COMM-059": "Wood tones to keep or avoid, epoxy preferences, and natural cracks",
    "CUST-COMM-060": "Describe the space, purpose, and feeling you want.",
    "CUST-COMM-214": "Table or tabletop",
    "CUST-COMM-067": (
        "Your request was received, but your photos did not upload. "
        "Email reference photos separately if needed."
    ),
    # -------------------------------------------------------------------------
    # CUST-CHECK
    # -------------------------------------------------------------------------
    "CUST-CHECK-001": "Payment is confirming",
    "CUST-CHECK-002": (
        "This is not a receipt. We'll email you when fulfillment begins. "
        "Your order will appear under Orders after processing."
    ),
    "CUST-CHECK-004": "No charge was made. Return to the piece when you're ready.",
    # -------------------------------------------------------------------------
    # CUST-AUTH
    # -------------------------------------------------------------------------
    "CUST-AUTH-049": "Confirm new email",
    "CUST-AUTH-052": "Confirm new email",
    "CUST-AUTH-026": "Reset password",
    "CUST-AUTH-027": "Enter your email to receive a reset link.",
    "CUST-AUTH-060": "Check your email to activate your account.",
    # -------------------------------------------------------------------------
    # CUST-ACCT — parallel card / list ledes and empty states
    # -------------------------------------------------------------------------
    "CUST-ACCT-008": "Use this email to sign in. To change it, select Change email.",
    "CUST-ACCT-004": "Your session ended. Sign in again.",
    "CUST-ACCT-044": "View your commission requests, statuses, and submission dates.",
    "CUST-ACCT-045": "No commission requests yet. Submit a request to see its status here.",
    "CUST-ACCT-041": "View your purchases, order statuses, and totals.",
    "CUST-ACCT-042": "No orders yet. Purchases you make while signed in appear here.",
    # -------------------------------------------------------------------------
    # ADMIN
    # -------------------------------------------------------------------------
    "ADMIN-ART-052": "Sold hides photos and removes Add to cart.",
    "ADMIN-COMM-BTN-594": "Decline and send reply",
    "ADMIN-USERS-001": "Admin users",
    "ADMIN-USERS-002": "Create and manage desk accounts. Super admins only.",
    # -------------------------------------------------------------------------
    # API-AUTH — constructive you-voice errors / clearer success
    # -------------------------------------------------------------------------
    "API-AUTH-001": "Enter your email.",
    "API-AUTH-002": "An account already uses this email.",
    "API-AUTH-003": "Your email or password is incorrect. Try again.",
    "API-AUTH-004": "Your account is disabled. Contact the studio for help.",
    "API-AUTH-005": "This password reset link is invalid or expired. Request a new one.",
    "API-AUTH-006": "This reset link has already been used. Request a new password reset link.",
    "API-AUTH-007": "This password reset link has expired. Request a new one.",
    "API-AUTH-008": "You do not have permission to do that. Sign in and try again.",
    "API-AUTH-009": "Enter your first name.",
    "API-AUTH-010": "Enter your last name.",
    "API-AUTH-011": "Enter your phone number.",
    "API-AUTH-012": "Enter a valid Canadian postal code.",
    "API-AUTH-013": "Your current password is incorrect. Try again.",
    "API-AUTH-014": "Enter an email different from your current email.",
    "API-AUTH-015": "This confirmation link is invalid or expired. Request a new one.",
    "API-AUTH-016": "This confirmation link has already been used.",
    "API-AUTH-017": "This confirmation link has expired. Request a new one.",
    "API-AUTH-018": "This confirmation link is invalid. Request a new one.",
    "API-AUTH-019": "This verification link is invalid or expired. Request a new one.",
    "API-AUTH-020": "This verification link has expired. Request a new one.",
    "API-AUTH-022": "Your password has been reset.",
    "API-AUTH-023": "Your profile has been updated.",
    "API-AUTH-024": "Your password has been updated.",
    "API-AUTH-026": "Your email has been updated.",
    "API-AUTH-027": "Your email is already verified.",
    "API-AUTH-028": "Your email has been verified.",
    # -------------------------------------------------------------------------
    # API-FE — mirror auth clarity; avoid vague codes
    # -------------------------------------------------------------------------
    "API-FE-002": "Artwork could not be created. Try again.",
    "API-FE-003": "Artwork could not be updated. Try again.",
    "API-FE-004": "Your commission request could not be sent. Try again.",
    "API-FE-005": "Your reference images could not be uploaded. Try again.",
    "API-FE-006": "Your email or password is incorrect. Try again.",
    "API-FE-008": "Could not send the password reset email. Try again in a moment.",
    "API-FE-009": "You do not have permission to do that. Sign in and try again.",
    "API-FE-010": "Your account could not be loaded. Try again.",
    "API-FE-011": "Your profile could not be updated. Try again.",
    "API-FE-012": "Your email change could not be confirmed. Try again.",
    "API-FE-013": "Your email could not be verified. Try again.",
    "API-FE-014": "That page or item could not be found. Check the link and try again.",
    "API-FE-015": "Your commission request could not be loaded. Try again.",
    "API-FE-016": "Your reply could not be sent. Try again.",
    "API-FE-017": "Commission status could not be updated. Try again.",
    "API-FE-018": "Your order could not be loaded. Try again.",
    "API-FE-019": "Order status could not be updated. Try again.",
    "API-FE-020": "Admin users could not be loaded. Try again.",
    "API-FE-021": "This admin user could not be updated. Try again.",
    "API-FE-022": "Checkout could not start. Try again.",
    "API-FE-023": "An account already uses this email.",
    "API-FE-025": "This password reset link is invalid or expired. Request a new one.",
    "API-FE-026": "An account already uses this email.",
    "API-FE-027": "Your password could not be updated. Try again.",
    "API-FE-028": "Your current password is incorrect. Try again.",
    "API-FE-029": "Your email change could not be started. Try again.",
    "API-FE-031": "This confirmation link is invalid or expired. Request a new one.",
    "API-FE-032": "This verification link is invalid or expired. Request a new one.",
    "API-FE-033": "Your verification email could not be sent. Try again.",
    "API-FE-035": "The admin user could not be created. Try again.",
    "API-FE-037": "Some commission requests could not be loaded. Try again.",
    # -------------------------------------------------------------------------
    # SEO — real meta/OG only. Misclassified H2/H3 channel titles omitted (Keep).
    # Titles: no "| Sandra Armstrong" when Current lacks it (template adds it).
    # -------------------------------------------------------------------------
    "SEO-001": (
        "Handmade wood mosaic wall panels, tabletops, and custom installs by "
        "Sandra Armstrong in Calgary, Alberta. Shop available work or request a commission."
    ),
    "SEO-009": (
        "Calgary wood mosaic artist Sandra Armstrong builds wall panels and custom "
        "installs by hand from natural tree-ring cross-sections for homes and spaces."
    ),
    "SEO-018": "Request a commission",
    "SEO-019": (
        "Request a custom wood mosaic from Sandra Armstrong. Share your brief for "
        "wall panels, tables, or installations made for your space."
    ),
    "SEO-016": (
        "Contact Sandra Armstrong in Calgary for commissions, shop questions, studio "
        "visits, and press inquiries. Reach out when you are ready to start."
    ),
    "SEO-024": (
        "How Sandra Armstrong collects, uses, and protects personal information when "
        "you browse this site, shop, or request a commission."
    ),
    "SEO-027": (
        "Terms governing use of the Sandra Armstrong website, including shop "
        "purchases and custom commission requests from the studio."
    ),
}
