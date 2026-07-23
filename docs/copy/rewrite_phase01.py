"""Phase 0+1: baseline Current from live, rewrite Improved, set Status, write CSV."""
from __future__ import annotations

import csv
import importlib.util
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CSV_PATH = ROOT / "copy-inventory.csv"


def _load(name: str):
    path = ROOT / name
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    assert spec.loader
    spec.loader.exec_module(mod)
    return mod


story = _load("_overrides_story.py")
rest = _load("_overrides_rest.py")

CURRENT_BASELINE = dict(story.CURRENT_BASELINE)
OVERRIDES = {**story.OVERRIDES, **rest.OVERRIDES}

# Extra Improved fixes: kill keyword-stuffed SEO Improved not covered by overrides.
SEO_FORCE_CURRENT = {
    "SEO-003",  # title field "About" — template adds brand
    "SEO-004",  # OG title already fine as Current
    "SEO-005",
    "SEO-006",
    "SEO-007",
    "SEO-012",
    "SEO-013",
    "SEO-014",
    "SEO-015",
    "SEO-022",
    "SEO-021",
    "SEO-029",
}

# Contact invite + visit notes live but thin in inventory — add Improved for inventoried only.
# Shop FeatureRow paragraph 2 (missing ID): add row after merge if absent.
SHOP_P2 = (
    "Browse available work made from natural wood cross-sections when you "
    "want a finished piece now."
)
CONTACT_INVITE = (
    "Request a custom piece for your space, or browse originals ready to buy "
    "in the shop."
)
CONTACT_BOOK = (
    "Email a few preferred dates. I will confirm your visit and send details."
)
CONTACT_PAY = (
    "Payment is due after I approve your request. Approval confirms the "
    "project can begin."
)

BRAND_ADJ = re.compile(
    r"Sandra Armstrong (password|email|account|sign-in|sign in)",
    re.I,
)
EM_DASH = re.compile(r"—|--")
SEMICOLON = re.compile(r";")


def violates(text: str) -> bool:
    if not text:
        return True
    if EM_DASH.search(text) or SEMICOLON.search(text):
        return True
    if BRAND_ADJ.search(text):
        return True
    return False


def scrub(text: str) -> str:
    text = text.replace("—", ". ").replace("--", ". ")
    text = text.replace(";", ".")
    text = re.sub(
        r"\b(?:your\s+)?Sandra Armstrong (password|email|account|sign-in)\b",
        r"your \1",
        text,
        flags=re.I,
    )
    text = re.sub(r"\byour\s+sign-in\b", "your sign-in", text, flags=re.I)
    text = re.sub(r"\.\s*\.", ".", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def main() -> None:
    with CSV_PATH.open(encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        fieldnames = list(reader.fieldnames or [])
        rows = list(reader)

    ids = {r["ID"] for r in rows}
    changed_current = 0
    changed_improved = 0

    for r in rows:
        rid = r["ID"]
        # Preserve Implemented email Current/Improved unless override
        was_implemented = r["Status"] == "Implemented"

        if rid in CURRENT_BASELINE:
            if r["Current copy"] != CURRENT_BASELINE[rid]:
                r["Current copy"] = CURRENT_BASELINE[rid]
                changed_current += 1

        cur = r["Current copy"]
        old_imp = r["Improved copy"]

        if rid in OVERRIDES:
            new_imp = OVERRIDES[rid]
        elif rid in CURRENT_BASELINE:
            # Live-baselined strings are already the intended copy unless overridden.
            new_imp = cur
        elif rid in SEO_FORCE_CURRENT:
            new_imp = cur
        elif was_implemented and rid.startswith("EMAIL-"):
            new_imp = old_imp or cur
        elif old_imp and not violates(old_imp):
            # Drop stuffed meta titles that append brand when Current is short topic-only
            if (
                rid.startswith("SEO-")
                and "Metadata title" in r["Title"]
                and "| Sandra Armstrong" in old_imp
                and "| Sandra Armstrong" not in cur
                and len(cur) < 40
            ):
                new_imp = cur
            else:
                new_imp = old_imp
        else:
            new_imp = scrub(old_imp) if old_imp and violates(old_imp) else cur
            if violates(new_imp):
                new_imp = scrub(cur) if not violates(cur) else cur

        if new_imp != old_imp:
            changed_improved += 1
        r["Improved copy"] = new_imp

        if was_implemented and rid.startswith("EMAIL-") and rid not in OVERRIDES:
            r["Status"] = "Implemented"
        elif new_imp == cur:
            r["Status"] = "Keep" if not was_implemented else r["Status"]
            if was_implemented and new_imp == cur:
                r["Status"] = "Implemented"
        else:
            r["Status"] = "Approved"

    # Add missing shop FeatureRow paragraph 2 if not present
    if "CUST-HOME-018" not in ids:
        rows.append(
            {
                "ID": "CUST-HOME-018",
                "Surface": "Customer UI",
                "Page / route": "/",
                "Title": "Shop section body 2",
                "Element type": "Body",
                "Current copy": SHOP_P2,
                "Improved copy": SHOP_P2,
                "File path": "apps/frontend/src/app/(home)/page.tsx",
                "Notes": "Parallel FeatureRow paragraph 2 with commissions/about.",
                "Status": "Keep",
            }
        )
        changed_current += 1

    # Contact invite lede if missing
    if "CUST-CONTACT-007" not in ids:
        rows.append(
            {
                "ID": "CUST-CONTACT-007",
                "Surface": "Customer UI",
                "Page / route": "/contact",
                "Title": "Contact invite lede",
                "Element type": "Lede",
                "Current copy": CONTACT_INVITE,
                "Improved copy": CONTACT_INVITE,
                "File path": "apps/frontend/src/app/contact/page.tsx",
                "Notes": "Parallel with about invite lede length.",
                "Status": "Keep",
            }
        )

    with CSV_PATH.open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames, lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)

    from collections import Counter

    print("rows", len(rows))
    print("status", dict(Counter(r["Status"] for r in rows)))
    print("changed_current", changed_current, "changed_improved", changed_improved)
    print(
        "approved_diff",
        sum(1 for r in rows if r["Improved copy"] != r["Current copy"]),
    )


if __name__ == "__main__":
    main()
