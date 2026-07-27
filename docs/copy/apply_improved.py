"""Apply Approved Improved copy into frontend files; mark Implemented in CSV."""
from __future__ import annotations

import argparse
import csv
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CSV_PATH = Path(__file__).resolve().parent / "copy-inventory.csv"


def jsx_variants(s: str) -> list[str]:
    """Return candidate spellings as they may appear in TSX source."""
    variants = [s]
    # Curly / straight apostrophe
    variants.append(s.replace("'", "\u2019"))
    variants.append(s.replace("\u2019", "'"))
    # JSX entity
    if "'" in s or "\u2019" in s:
        variants.append(s.replace("'", "&apos;").replace("\u2019", "&apos;"))
        variants.append(s.replace("I'll", "I&apos;ll").replace("I\u2019ll", "I&apos;ll"))
    # Normalize whitespace to single spaces for search of collapsed form
    collapsed = re.sub(r"\s+", " ", s).strip()
    if collapsed not in variants:
        variants.append(collapsed)
    # Dedupe preserve order
    seen = set()
    out = []
    for v in variants:
        if v not in seen:
            seen.add(v)
            out.append(v)
    return out


def replace_in_text(text: str, old: str, new: str) -> tuple[str, int]:
    """Replace old with new, trying JSX variants. Returns (text, count)."""
    total = 0
    for variant in jsx_variants(old):
        if variant not in text:
            continue
        # Prefer matching JSX entity form for replacement when variant used entity
        replacement = new
        if "&apos;" in variant:
            replacement = new.replace("'", "&apos;").replace("\u2019", "&apos;")
        count = text.count(variant)
        if count:
            text = text.replace(variant, replacement)
            total += count
            break
    # Also try multiline-ish: current may be single line in CSV but wrapped in source
    if total == 0:
        # Build regex allowing flexible whitespace between words
        words = re.split(r"\s+", old.strip())
        if len(words) >= 4:
            pat = re.compile(r"\s+".join(re.escape(w) for w in words))
            matches = list(pat.finditer(text))
            if matches:
                # Replace from end
                for m in reversed(matches):
                    # Keep surrounding whitespace style: use space-normalized new
                    # If match spans newlines, use same line breaks roughly via single spaces
                    text = text[: m.start()] + new + text[m.end() :]
                    total += 1
    return text, total


def load_rows():
    with CSV_PATH.open(encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        return list(reader), list(reader.fieldnames or [])


def save_rows(rows, fieldnames):
    with CSV_PATH.open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames, lineterminator="\n")
        w.writeheader()
        w.writerows(rows)


def apply_prefixes(prefixes: tuple[str, ...], dry_run: bool = False) -> None:
    rows, fieldnames = load_rows()
    by_file: dict[str, list] = defaultdict(list)
    selected = []
    for r in rows:
        if r["Status"] != "Approved":
            continue
        if r["Improved copy"] == r["Current copy"]:
            continue
        if not any(r["ID"].startswith(p) for p in prefixes):
            continue
        # Skip email / backend java unless path is frontend
        path = r["File path"].replace("\\", "/")
        if not path.startswith("apps/frontend/"):
            continue
        selected.append(r)
        by_file[path].append(r)

    print(f"Selected {len(selected)} Approved rows across {len(by_file)} files")
    file_hits = 0
    missing = []

    for rel, items in sorted(by_file.items()):
        abs_path = ROOT / rel
        if not abs_path.exists():
            print("MISSING FILE", rel)
            for r in items:
                missing.append((r["ID"], "file missing", r["Current copy"][:40]))
            continue
        text = abs_path.read_text(encoding="utf-8")
        original = text
        for r in items:
            old, new = r["Current copy"], r["Improved copy"]
            text2, n = replace_in_text(text, old, new)
            if n == 0:
                # Maybe live already has Improved
                text3, n2 = replace_in_text(text, new, new)
                if new in text or any(v in text for v in jsx_variants(new)):
                    print(f"  already live {r['ID']}")
                    r["Current copy"] = new
                    r["Status"] = "Implemented"
                    continue
                missing.append((r["ID"], rel, old[:60]))
                continue
            text = text2
            print(f"  {r['ID']}: replaced x{n}")
            r["Current copy"] = new
            r["Status"] = "Implemented"
        if text != original:
            file_hits += 1
            if not dry_run:
                abs_path.write_text(text, encoding="utf-8", newline="\n")
                print("WROTE", rel)
            else:
                print("DRY would write", rel)

    if not dry_run:
        save_rows(rows, fieldnames)

    print("files_changed", file_hits)
    if missing:
        print("UNREPLACED", len(missing))
        for m in missing[:40]:
            print(" ", m)


def main():
    p = argparse.ArgumentParser()
    p.add_argument(
        "--prefixes",
        required=True,
        help="Comma-separated ID prefixes e.g. CUST-HOME,CUST-ABOUT,CUST-CONTACT,SEO",
    )
    p.add_argument("--dry-run", action="store_true")
    args = p.parse_args()
    prefixes = tuple(x.strip() for x in args.prefixes.split(",") if x.strip())
    apply_prefixes(prefixes, dry_run=args.dry_run)


if __name__ == "__main__":
    main()
