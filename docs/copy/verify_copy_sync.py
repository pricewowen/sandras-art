"""Verify inventory Current copy appears in listed source files."""
from __future__ import annotations

import csv
import re
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CSV_PATH = Path(__file__).resolve().parent / "copy-inventory.csv"


def variants(s: str) -> list[str]:
    apos = "'"
    curly = "\u2019"
    entity = "&apos;"
    out = [s, s.replace(apos, curly), s.replace(curly, apos)]
    if apos in s or curly in s:
        out.append(s.replace(apos, entity).replace(curly, entity))
    # common JSX We will / I'll
    if "We'll" in s:
        out.append(s.replace("We'll", "We" + entity + "ll"))
    if "I'll" in s:
        out.append(s.replace("I'll", "I" + entity + "ll"))
    if "Don't" in s:
        out.append(s.replace("Don't", "Don" + entity + "t"))
    if "can't" in s:
        out.append(s.replace("can't", "can" + entity + "t"))
    seen: set[str] = set()
    ordered: list[str] = []
    for v in out:
        if v not in seen:
            seen.add(v)
            ordered.append(v)
    return ordered


def normalize(s: str) -> str:
    s = s.replace("<br>", " ").replace("<br/>", " ").replace("<br />", " ")
    s = re.sub(r"\s+", " ", s).strip()
    return s


def find_in(text: str, needle: str) -> bool:
    for v in variants(needle):
        if v in text:
            return True
    # HTML email closes often split Thanks, / Sandra across <br> + newline
    if normalize(needle) and normalize(needle) in normalize(text):
        return True
    words = re.split(r"\s+", needle.strip())
    if len(words) >= 2:
        pat = re.compile(r"\s+".join(re.escape(w) for w in words))
        if pat.search(text):
            return True
    return False


def main() -> None:
    with CSV_PATH.open(encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))

    ok = 0
    missing_file: list[tuple[str, str]] = []
    not_found: list[dict] = []
    skip = 0

    for r in rows:
        path = (r["File path"] or "").replace("\\", "/")
        cur = r["Current copy"]
        if not path:
            skip += 1
            continue
        abs_path = ROOT / path
        if not abs_path.exists():
            missing_file.append((r["ID"], path))
            continue
        text = abs_path.read_text(encoding="utf-8", errors="replace")
        if find_in(text, cur):
            ok += 1
            continue
        imp = r["Improved copy"]
        not_found.append(
            {
                "id": r["ID"],
                "status": r["Status"],
                "file": path,
                "cur": cur,
                "imp_in_file": bool(imp) and find_in(text, imp),
                "title": r["Title"],
                "element": r["Element type"],
            }
        )

    print("rows", len(rows))
    print("status", dict(Counter(r["Status"] for r in rows)))
    print("ok", ok)
    print("not_found", len(not_found))
    print("missing_file", len(missing_file))
    print("skip_no_path", skip)
    print()
    if missing_file:
        print("MISSING FILES")
        for i, p in missing_file:
            print(f"  {i}  {p}")
        print()

    by_st = Counter(n["status"] for n in not_found)
    print("not_found by status", dict(by_st))
    print(
        "not_found but Improved present (Current stale)",
        sum(1 for n in not_found if n["imp_in_file"]),
    )
    print(
        "true missing (neither Current nor Improved)",
        sum(1 for n in not_found if not n["imp_in_file"]),
    )
    print()
    print("DRIFT DETAIL")
    for n in not_found:
        flag = "IMP_LIVE" if n["imp_in_file"] else "MISSING"
        cur_short = n["cur"].replace("\n", " ")[:90]
        print(f"{flag}|{n['id']}|{n['status']}|{n['element']}|{n['file']}")
        print(f"  CUR: {cur_short}")


if __name__ == "__main__":
    main()
