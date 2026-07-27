"""Apply Approved API-AUTH Improved strings into auth-service Java sources."""
from __future__ import annotations

import csv
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CSV_PATH = Path(__file__).resolve().parent / "copy-inventory.csv"
AUTH_ROOT = ROOT / "apps" / "auth-service" / "src" / "main" / "java"


def main() -> None:
    with CSV_PATH.open(encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        fields = list(reader.fieldnames or [])
        rows = list(reader)

    replacements: list[tuple[str, str, str]] = []
    for r in rows:
        if not r["ID"].startswith("API-AUTH"):
            continue
        if r["Status"] != "Approved":
            continue
        cur, imp = r["Current copy"], r["Improved copy"]
        if cur == imp:
            r["Status"] = "Implemented"
            print(f"{r['ID']}: same text, marked Implemented")
            continue
        replacements.append((r["ID"], cur, imp))

    # Load all main java files
    java_files = list(AUTH_ROOT.rglob("*.java"))
    file_texts = {p: p.read_text(encoding="utf-8") for p in java_files}

    for rid, cur, imp in replacements:
        # Prefer exact quoted message forms used in Java
        patterns = [
            (f'"{cur}"', f'"{imp}"'),
            (f'\\"{cur}\\"', f'\\"{imp}\\"'),  # JSON escaped in string literals
        ]
        hits = 0
        touched: list[Path] = []
        for path, text in file_texts.items():
            new_text = text
            for old, new in patterns:
                if old in new_text:
                    count = new_text.count(old)
                    new_text = new_text.replace(old, new)
                    hits += count
            if new_text != text:
                file_texts[path] = new_text
                touched.append(path)
        if hits == 0:
            print(f"UNREPLACED {rid}: {cur!r}")
            continue
        print(f"{rid}: {hits}x -> {[str(p.relative_to(ROOT)) for p in touched]}")
        for r in rows:
            if r["ID"] == rid:
                r["Current copy"] = imp
                r["Status"] = "Implemented"
                break

    for path, text in file_texts.items():
        path.write_text(text, encoding="utf-8", newline="\n")

    with CSV_PATH.open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fields, lineterminator="\n")
        w.writeheader()
        w.writerows(rows)

    from collections import Counter

    print("status", dict(Counter(r["Status"] for r in rows)))
    remaining = [r["ID"] for r in rows if r["Status"] == "Approved"]
    print("remaining Approved", remaining)


if __name__ == "__main__":
    main()
