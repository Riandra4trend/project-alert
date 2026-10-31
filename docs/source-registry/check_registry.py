"""Validate docs/project-alert-source-registry.xlsx. Exits non-zero on any failure.

Run from the repository root: python docs/source-registry/check_registry.py
"""

import datetime as dt
import sys

from openpyxl import load_workbook
from openpyxl.utils import get_column_letter, range_boundaries

from registry_schema import (
    DATE_COLUMNS, EM_DASH, ENUM_COLUMNS, ID_SUB_SHEETS, MVP_IDS, SHEETS, URL_COLUMNS, WORKBOOK,
)

# Status-like columns that must carry a dropdown.
VALIDATED_COLUMNS = set(ENUM_COLUMNS)


def column_values(ws, idx):
    return [ws.cell(row=r, column=idx) for r in range(2, ws.max_row + 1)]


def has_validation(ws, letter):
    target = f"{letter}2"
    for dv in ws.data_validations.dataValidation:
        if dv.type == "list" and target in dv.sqref:
            return True
    return False


def check(wb):
    errors = []
    table_names = set()
    for name, (table_name, headers) in SHEETS.items():
        if name not in wb.sheetnames:
            errors.append(f"missing sheet {name!r}")
            continue
        ws = wb[name]
        actual = [c.value for c in ws[1]][: len(headers)]
        if actual != headers or ws.max_column != len(headers):
            errors.append(f"{name}: headers {[c.value for c in ws[1]]} != {headers}")
            continue
        if not ws.tables:
            errors.append(f"{name}: no Excel table")
        for t in ws.tables.values():
            if t.displayName in table_names:
                errors.append(f"{name}: duplicate table name {t.displayName}")
            table_names.add(t.displayName)
            min_col, min_row, max_col, max_row = range_boundaries(t.ref)
            if (min_col, min_row, max_col) != (1, 1, len(headers)) or max_row < ws.max_row:
                errors.append(f"{name}: table {t.displayName} range {t.ref} does not cover the sheet")
            if t.autoFilter is None:
                errors.append(f"{name}: table {t.displayName} has no autofilter")
        if ws.freeze_panes != "A2":
            errors.append(f"{name}: header row is not frozen (freeze_panes={ws.freeze_panes})")

        for idx, header in enumerate(headers, start=1):
            letter = get_column_letter(idx)
            cells = column_values(ws, idx)
            if header in ENUM_COLUMNS:
                allowed = set(ENUM_COLUMNS[header])
                for c in cells:
                    if c.value not in allowed:
                        errors.append(f"{name}!{c.coordinate}: {c.value!r} not in {sorted(allowed)}")
            if header in VALIDATED_COLUMNS and not has_validation(ws, letter):
                errors.append(f"{name}: column {header!r} has no dropdown data validation")
            if header in URL_COLUMNS:
                for c in cells:
                    if c.value is None:
                        continue
                    target = c.hyperlink.target if c.hyperlink else None
                    if not target or not str(target).startswith(("http://", "https://")):
                        errors.append(f"{name}!{c.coordinate}: URL cell without http(s) hyperlink")
            if header in DATE_COLUMNS:
                for c in cells:
                    if c.value is not None and not isinstance(c.value, (dt.date, dt.datetime)):
                        errors.append(f"{name}!{c.coordinate}: date cell holds {type(c.value).__name__}")
                    elif c.value is not None and c.number_format != "yyyy-mm-dd":
                        errors.append(f"{name}!{c.coordinate}: date format {c.number_format!r}")

        for row in ws.iter_rows():
            for c in row:
                if isinstance(c.value, str) and EM_DASH in c.value:
                    errors.append(f"{name}!{c.coordinate}: contains an em dash")

    if "All Sources" in wb.sheetnames:
        ids = [c.value for c in column_values(wb["All Sources"], 1)]
        if any(not i for i in ids):
            errors.append("All Sources: empty Source ID")
        dupes = sorted({i for i in ids if ids.count(i) > 1})
        if dupes:
            errors.append(f"All Sources: duplicate Source IDs {dupes}")
        known = set(ids)
        for name in ID_SUB_SHEETS:
            if name in wb.sheetnames:
                for c in column_values(wb[name], 1):
                    if c.value not in known:
                        errors.append(f"{name}!{c.coordinate}: Source ID {c.value!r} not in All Sources")
        if "Countries and Coverage" in wb.sheetnames:
            for c in column_values(wb["Countries and Coverage"], 2):
                for i in (c.value or "").split(", "):
                    if i and i not in known:
                        errors.append(f"Countries and Coverage!{c.coordinate}: Source ID {i!r} not in All Sources")
        missing = [i for i in MVP_IDS if i not in known]
        if missing:
            errors.append(f"All Sources: MVP source ids missing {missing}")
        if "Source Integration Tracker" in wb.sheetnames:
            tracked = {c.value for c in column_values(wb["Source Integration Tracker"], 1)}
            for i in MVP_IDS:
                if i not in tracked:
                    errors.append(f"Source Integration Tracker: MVP source {i!r} missing")
    return errors


def main():
    if not WORKBOOK.exists():
        sys.exit(f"FAIL: {WORKBOOK} does not exist; run make registry")
    errors = check(load_workbook(WORKBOOK))
    if errors:
        for e in errors:
            print(f"FAIL: {e}")
        sys.exit(1)
    print(f"OK: {WORKBOOK.name} passed all checks")


if __name__ == "__main__":
    main()
