"""Build copy-inventory.xlsx from copy-inventory.csv with column widths fit to content."""
from __future__ import annotations

import csv
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font
from openpyxl.utils import get_column_letter

HERE = Path(__file__).resolve().parent
CSV_PATH = HERE / "copy-inventory.csv"
XLSX_PATH = HERE / "copy-inventory.xlsx"

# Excel width units are approximate character widths. Cap keeps long copy usable.
MAX_WIDTH = 80
MIN_WIDTH = 8
PADDING = 2


def main() -> None:
    with CSV_PATH.open(encoding="utf-8-sig", newline="") as f:
        rows = list(csv.reader(f))
    if not rows:
        raise SystemExit(f"No rows in {CSV_PATH}")

    wb = Workbook()
    ws = wb.active
    ws.title = "Copy inventory"

    header_font = Font(bold=True)
    wrap = Alignment(wrap_text=True, vertical="top")

    for r_idx, row in enumerate(rows, start=1):
        for c_idx, value in enumerate(row, start=1):
            cell = ws.cell(row=r_idx, column=c_idx, value=value)
            cell.alignment = wrap
            if r_idx == 1:
                cell.font = header_font

    col_count = max(len(r) for r in rows)
    for c_idx in range(1, col_count + 1):
        max_len = 0
        for r_idx, row in enumerate(rows):
            if c_idx - 1 >= len(row):
                continue
            text = row[c_idx - 1] or ""
            # Width from longest single line (wrap still shows full text)
            for line in text.splitlines() or [""]:
                max_len = max(max_len, len(line))
        width = max(MIN_WIDTH, min(MAX_WIDTH, max_len + PADDING))
        ws.column_dimensions[get_column_letter(c_idx)].width = width

    ws.auto_filter.ref = ws.dimensions
    ws.freeze_panes = "A2"

    wb.save(XLSX_PATH)
    print(f"Wrote {XLSX_PATH} ({len(rows) - 1} data rows, {col_count} columns)")


if __name__ == "__main__":
    main()
