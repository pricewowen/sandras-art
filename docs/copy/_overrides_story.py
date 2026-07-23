"""Story-surface copy: live Current baselines + Improved overrides.

CUST-HOME / CUST-ABOUT / CUST-CONTACT (and story-adjacent shop/port when needed).
Omit from OVERRIDES = Keep after CURRENT_BASELINE (live Current already best).

Shop FeatureRow has two live <p> tags but only CUST-HOME-017 in inventory
(CUST-HOME-018 is missing). Baseline/override 017 is paragraph 1. Live paragraph 2:
"Browse available work made from natural wood cross-sections when you want a finished piece now."
BrowseDetailView FeatureRow ("Request a similar piece" / body) is not in _compact.json.
"""

# Inventory Current → live string where code already drifted.
CURRENT_BASELINE = {
    # Home FeatureRow bodies (parallel short-form, I-voice)
    "CUST-HOME-007": (
        "I build wall panels, tabletops, and custom installs for homes and "
        "spaces across Calgary and Alberta."
    ),
    "CUST-HOME-008": (
        "Tell me about your space and I'll help with wood, scale, and finish."
    ),
    "CUST-HOME-012": (
        "I create wood mosaic art from tree-ring cross-sections for walls, "
        "furniture, and installs in Calgary."
    ),
    "CUST-HOME-013": (
        "Each piece starts with salvaged wood that I shape by hand into calm, "
        "balanced compositions."
    ),
    # Shop FeatureRow paragraph 1 (paragraph 2 uninventoried; see module docstring)
    "CUST-HOME-017": (
        "I keep original wall panels and furniture pieces ready in the studio shop."
    ),
    # Parallel CTAs: Request a commission / Meet Sandra / Shop originals
    "CUST-HOME-014": "Meet Sandra",
    # Category card descriptions (3–5 words, parallel)
    "CUST-HOME-027": "Past commissions and installs",
    "CUST-HOME-030": "Originals available to buy",
    "CUST-HOME-033": "Custom work made to order",
    # Contact studio voice (I), not third-person Sandra
    "CUST-CONTACT-002": (
        "Ask about commissions, shop pieces, or studio visits. "
        "I usually reply within one to three business days."
    ),
}

# Improved copy that should differ from baselined Current. Keeps omitted.
OVERRIDES = {
    # Sentence case titles
    "CUST-HOME-001": "Handcrafted wood mosaic art",
    "CUST-HOME-006": "Custom work",
    # FeatureRow paragraph 2: bring into 15–25 word band, match sibling length
    "CUST-HOME-008": (
        "Tell me about your space and I will help with wood, scale, and finish "
        "for your piece."
    ),
    # Shop FeatureRow paragraph 1: same band as commissions/about siblings
    "CUST-HOME-017": (
        "I keep original wall panels and furniture pieces ready to buy in the "
        "studio shop."
    ),
    # Explore band
    "CUST-HOME-024": (
        "Explore the portfolio, shop originals, or request a commission."
    ),
    # Parallel outcome CTA with hero / FeatureRow shop CTA
    "CUST-HOME-021": "Shop originals",
    # Error: drop filler "right now"
    "CUST-HOME-020": "We couldn't load the shop. Try again in a moment.",
    # Keep Meet Sandra as CTA (do not regress to vague "About my work")
    "CUST-HOME-014": "Meet Sandra",
}

# Keep after baseline (omit from OVERRIDES): HOME-002–005, 007, 009–016, 019,
# 022–023, 025–035 except those listed above; ABOUT-001; CONTACT-001, 003–006.
# Story-adjacent CUST-SHOP / CUST-PORT in compact.json already Keep-quality
# (no OVERRIDES). BrowseDetailView FeatureRow not inventoried.
