"""Build docs/project-alert-source-registry.xlsx from docs/source-registry/sources.json.

Run from the repository root: python docs/source-registry/build_registry.py
"""

import datetime as dt
import json
import sys

from openpyxl import Workbook
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.worksheet.table import Table, TableStyleInfo

from registry_schema import (
    DATE_COLUMNS, EM_DASH, ENUM_COLUMNS, FORMAT_LAST_ROW, SHEETS, SOURCES_JSON, URL_COLUMNS, WORKBOOK,
)

GREEN = PatternFill("solid", start_color="C6EFCE", end_color="C6EFCE")
AMBER = PatternFill("solid", start_color="FFEB9C", end_color="FFEB9C")
RED = PatternFill("solid", start_color="FFC7CE", end_color="FFC7CE")
GREY = PatternFill("solid", start_color="D9D9D9", end_color="D9D9D9")
BLUE = PatternFill("solid", start_color="DDEBF7", end_color="DDEBF7")
STATUS_COLORS = {
    "Active": GREEN, "Verified": GREEN, "Complete": GREEN,
    "Testing": AMBER, "In Development": AMBER, "Partially Verified": AMBER, "In Progress": AMBER,
    "Blocked": RED, "Deprecated": RED, "Disabled": RED,
    "Unverified": GREY, "Not Started": GREY, "Open": GREY,
    "Researching": BLUE,
}
STATUS_COLUMNS = {"Verification Status", "Integration Status", "Research Status"}
WIDE_COLUMNS = {
    "Automation Restrictions or Terms", "Automation Restrictions", "Research Notes", "Notes", "Details",
    "Rate Limits or Access Constraints", "Next Action", "Unresolved Questions", "Technical Risks",
    "Eligibility Restrictions", "Relevant Sources", "Collection Method", "Last Error",
}


def notes_with_assumptions(src):
    """Research notes stay factual; unverified statements are appended with an explicit label."""
    notes = src["researchNotes"].strip()
    assumptions = src["assumptions"].strip()
    if assumptions:
        label = assumptions if assumptions.lower().startswith("unverified") else f"Unverified: {assumptions}"
        notes = f"{notes} | {label}" if notes else label
    return notes


def as_date(value):
    return dt.date.fromisoformat(value) if value else None


def readme_rows(data):
    s = data["sources"]
    return [
        ("Purpose", "Planning artifact for Project Alert opportunity sources (job portals, specialist boards, company careers APIs and freelance marketplaces). It records what each source offers, how it may legitimately be collected and where integration work stands. It is NOT the runtime database: runtime behaviour (enabled flag, schedule, cursors, last run) lives in the application database `source` table, whose ids match the Source ID column here."),
        ("Source of truth", f"docs/source-registry/sources.json (lastUpdated {data['lastUpdated']}, {len(s)} sources). This workbook is generated from it; edit the JSON, never the workbook, then regenerate."),
        ("Regenerate", "From the repository root: `make registry` (runs `python docs/source-registry/build_registry.py`). Requires Python 3 and openpyxl (`python -m pip install -r docs/source-registry/requirements.txt`)."),
        ("Check", "`make registry-check` (runs `python docs/source-registry/check_registry.py`). Fails on missing sheets or headers, missing tables or frozen panes, unknown Source IDs, non-standard status values, missing dropdowns, URLs without http(s) hyperlinks, missing MVP sources, or any em dash character."),
        ("How to add a source", "1) Pick a lower-case slug id (e.g. `adzuna`); a site that has both jobs and freelance projects is ONE entry with Opportunity Type `Both`. 2) Add an object to `sources` in sources.json with every field used by the existing entries (master fields, `job` block or null, `freelance` block or null, `tracker`, `backlog`, `evidence`, `assumptions`). 3) Start with Verification Status `Unverified` and Integration Status `Researching`. 4) Regenerate and run the check."),
        ("How to verify access methods", "Read the official site, API or feed docs, terms of service and robots.txt. Record each confirmed fact as an `evidence` entry {url, fact} pointing at the official page. Never bypass logins, CAPTCHAs, paywalls or anti-bot systems and never spoof headers or rotate IPs. Probe at most one or two GET requests per endpoint with the User-Agent `ProjectAlertResearch/0.1 (+https://github.com/Riandra4trend/project-alert)`. A source without a permitted, practical access method is recorded as Blocked or as a manual opportunity, never as a working integration."),
        ("How to update statuses", "Change the value in sources.json and update Last Verified Date (`lastVerified`) when facts were re-checked. Verification Status describes how well the facts are confirmed; Integration Status describes engineering progress. The engineering team updates the `tracker` block (Adapter Implemented, tests, Last Successful Run, Last Error, Next Action) as adapters progress."),
        ("How to implement a new adapter", "1) Confirm the source is Verified or Partially Verified with a permitted collection method and no Blocked integration status. 2) Set Integration Status to `In Development`. 3) Implement the adapter in the collection engine using only the documented endpoint, honouring documented rate limits, attribution and backlink rules (see Automation Restrictions). 4) Test collection, pagination, normalization, deduplication, rate limiting and error handling and mark each tracker column `Yes`. 5) Move to `Testing` while running against production data."),
        ("Active rule", "A source becomes `Active` ONLY after its adapter is implemented, tested (all tracker test columns `Yes` or `Not Applicable`) and demonstrated with a recorded Last Successful Run. Research never sets `Active`."),
        ("Verified facts vs assumptions", "Research Notes contain facts confirmed on official pages (see `evidence` in sources.json). Statements that could not be confirmed are prefixed `Unverified:` (inline or appended after ` | `) and are also stored in the `assumptions` field. Unknown values are left blank or set to the literal `Unknown`; nothing is guessed."),
        ("Geographic reach vs eligibility", "Primary Countries or Regions and the Countries and Coverage sheet describe a source's geographic reach (where it lists opportunities). Each individual opportunity can still carry its own eligibility restriction (e.g. Remotive `candidate_required_location`, Himalayas `locationRestrictions`, WWR `region`). A worldwide source does not mean every opportunity is open worldwide."),
        ("Sheet: All Sources", "One row per source with every master field."),
        ("Sheet: Job Portals", "Sources with Opportunity Type `Job` or `Both`."),
        ("Sheet: Freelance Marketplaces", "Sources with Opportunity Type `Freelance Project` or `Both`."),
        ("Sheet: Source Integration Tracker", "Every source with Integration Priority `High` or an Integration Status other than `Not Started`. Tracker flags: `Yes`, `No` (not yet demonstrated), `Partial`, `Not Applicable`."),
        ("Sheet: Countries and Coverage", "Markets with the Source IDs that reach them. Sources listed are those with a permitted or researched access method; blocked portals are named in Notes."),
        ("Sheet: Research Backlog", "Sources with Integration Status `Not Started`, `Researching` or `Blocked`, plus MVP sources whose research is not Complete. Research Status: `Open`, `In Progress`, `Complete`, `Blocked`."),
        ("Field: Source Category", "`Job Portal` (general or national job sites), `Freelance Marketplace` (project marketplaces), `Specialist Board` (remote or niche boards), `Company Careers` (ATS posting APIs per employer), `Other` (community threads and similar)."),
        ("Field: Opportunity Type", "`Job`, `Freelance Project` or `Both`."),
        ("Field: Yes/No columns", "`Yes`, `No`, `Partial`, `Unknown`. Salary or Project Budget Visibility is `Partial` when only some listings show pay."),
        ("Field: Permitted Collection Method", "The access path the source permits (official API, RSS, open data), or `None` / `Partner program only` when no permitted automated path exists."),
        ("Status: Verification", "`Verified` (access method, auth and terms confirmed on official pages), `Partially Verified` (some facts confirmed), `Unverified` (nothing confirmed on official pages), `Blocked` (official pages could not be read, e.g. HTTP 403 or 503), `Deprecated` (service shut down)."),
        ("Status: Integration", "`Not Started`, `Researching`, `In Development`, `Testing`, `Active`, `Blocked` (terms prohibit automated collection or partner approval is required; reason in notes), `Disabled` (deprecated or switched off)."),
        ("Status: Priority", "`High`, `Medium`, `Low`: value to Project Alert users weighted by practicality of legitimate access."),
        ("Colours", "Green: Active, Verified, Complete. Amber: In Development, Testing, Partially Verified, In Progress. Red: Blocked, Deprecated, Disabled, and any recorded Last Error. Grey: Unverified, Not Started, Open. Blue: Researching."),
        ("Dates", "Date cells are real dates formatted yyyy-mm-dd."),
    ]


def build_rows(data):
    sources = data["sources"]
    rows = {"README": readme_rows(data)}
    rows["All Sources"] = [(
        s["id"], s["name"], s["category"], s["opportunityType"], s["officialUrl"], s["listingUrl"],
        s["regions"], s["globalCoverage"], s["remoteSupported"], s["industries"], s["skillsCategories"],
        s["officialApi"], s["rssFeed"], s["publicListings"], s["permittedCollectionMethod"], s["authRequired"],
        s["automationTerms"], s["rateLimits"], s["budgetVisibility"], s["verificationStatus"],
        s["integrationStatus"], s["priority"], notes_with_assumptions(s), as_date(s["lastVerified"]),
    ) for s in sources]
    rows["Job Portals"] = [(
        s["id"], s["name"], s["officialUrl"], s["listingUrl"], s["regions"], s["globalCoverage"],
        s["remoteSupported"], s["job"]["employmentTypes"], s["industries"], s["job"]["jobCategories"],
        s["job"]["salaryAvailable"], s["permittedCollectionMethod"], s["automationTerms"],
        s["verificationStatus"], s["integrationStatus"], s["priority"], notes_with_assumptions(s),
    ) for s in sources if s["opportunityType"] in ("Job", "Both")]
    rows["Freelance Marketplaces"] = [(
        s["id"], s["name"], s["officialUrl"], s["listingUrl"], s["regions"], s["globalCoverage"],
        s["freelance"]["projectCategories"], s["freelance"]["fixedPrice"], s["freelance"]["hourly"],
        s["freelance"]["contractConsulting"], s["freelance"]["budgetAvailable"], s["freelance"]["clientInfo"],
        s["freelance"]["deadline"], s["permittedCollectionMethod"], s["automationTerms"],
        s["verificationStatus"], s["integrationStatus"], s["priority"], notes_with_assumptions(s),
    ) for s in sources if s["opportunityType"] in ("Freelance Project", "Both")]
    rows["Source Integration Tracker"] = [(
        s["id"], s["name"], s["opportunityType"], t["adapterImplemented"], t["collectionMethod"],
        t["authConfigured"], t["collectionTested"], t["paginationTested"], t["normalizationTested"],
        t["dedupTested"], t["rateLimitingImplemented"], t["errorHandlingImplemented"],
        as_date(t["lastSuccessfulRun"]), t["lastError"] or None, s["integrationStatus"], s["priority"],
        t["nextAction"],
    ) for s in sources for t in [s["tracker"]] if s["priority"] == "High" or s["integrationStatus"] != "Not Started"]
    rows["Countries and Coverage"] = [(
        c["region"], ", ".join(c["sourceIds"]), c["opportunityTypes"], c["remoteWork"], c["eligibility"],
        c["industries"], c["notes"],
    ) for c in data["coverage"]]
    rows["Research Backlog"] = [(
        s["id"], s["name"], b["candidateUrl"], s["opportunityType"], b["researchStatus"],
        b["unresolvedQuestions"], b["potentialAccessMethod"], b["technicalRisks"], b["nextAction"], s["priority"],
    ) for s in sources for b in [s["backlog"]]
        if s["integrationStatus"] in ("Not Started", "Researching", "Blocked") or b["researchStatus"] != "Complete"]
    return rows


def column_width(header):
    if header in WIDE_COLUMNS:
        return 60
    if header in URL_COLUMNS:
        return 42
    if header in ("Source Name", "Marketplace Name", "Primary Countries or Regions", "Countries and Regions"):
        return 30
    return max(14, min(28, len(header) + 4))


def write_sheet(wb, name, table_name, headers, rows):
    ws = wb.create_sheet(name)
    ws.append(headers)
    for row in rows:
        ws.append(["" if v is None else v for v in row])
        for cell in ws[ws.max_row]:
            if cell.value == "":
                cell.value = None

    wrap = Alignment(wrap_text=True, vertical="top")
    for idx, header in enumerate(headers, start=1):
        letter = get_column_letter(idx)
        ws.column_dimensions[letter].width = column_width(header) if name != "README" else (28 if idx == 1 else 120)
        ws.cell(row=1, column=idx).font = Font(bold=True)
        for cell in ws[letter][1:]:
            cell.alignment = wrap
            if header in DATE_COLUMNS and cell.value is not None:
                cell.number_format = "yyyy-mm-dd"
            if header in URL_COLUMNS and cell.value:
                cell.hyperlink = cell.value
                cell.style = "Hyperlink"
                cell.alignment = wrap

    last_row = max(ws.max_row, 2)
    ref = f"A1:{get_column_letter(len(headers))}{last_row}"
    table = Table(displayName=table_name, ref=ref)
    table.tableStyleInfo = TableStyleInfo(name="TableStyleMedium2", showRowStripes=True)
    ws.add_table(table)
    ws.freeze_panes = "A2"

    for idx, header in enumerate(headers, start=1):
        letter = get_column_letter(idx)
        rng = f"{letter}2:{letter}{FORMAT_LAST_ROW}"
        if header in ENUM_COLUMNS:
            dv = DataValidation(type="list", formula1='"' + ",".join(ENUM_COLUMNS[header]) + '"', allow_blank=False)
            dv.error = f"Use one of: {', '.join(ENUM_COLUMNS[header])}"
            dv.errorTitle = f"Invalid {header}"
            dv.showErrorMessage = True
            dv.add(rng)
            ws.add_data_validation(dv)
        if header in STATUS_COLUMNS:
            for value, fill in STATUS_COLORS.items():
                if value in ENUM_COLUMNS[header]:
                    ws.conditional_formatting.add(rng, FormulaRule(formula=[f'{letter}2="{value}"'], fill=fill))
        if header in ("Integration Priority", "Priority"):
            ws.conditional_formatting.add(rng, FormulaRule(formula=[f'{letter}2="High"'], font=Font(bold=True)))
        if header == "Last Error":
            ws.conditional_formatting.add(rng, FormulaRule(formula=[f'LEN({letter}2)>0'], fill=RED))

    # Blocker highlight: tint the Source ID of every row whose integration is Blocked.
    if "Integration Status" in headers and headers[0] == "Source ID":
        status_letter = get_column_letter(headers.index("Integration Status") + 1)
        ws.conditional_formatting.add(
            f"A2:A{FORMAT_LAST_ROW}",
            FormulaRule(formula=[f'${status_letter}2="Blocked"'], fill=RED, font=Font(bold=True, color="9C0006")),
        )
    return ws


def main():
    data = json.loads(SOURCES_JSON.read_text(encoding="utf-8"))
    if EM_DASH in SOURCES_JSON.read_text(encoding="utf-8"):
        sys.exit("sources.json contains an em dash character; replace it before building")
    rows = build_rows(data)
    wb = Workbook()
    wb.remove(wb.active)
    for name, (table_name, headers) in SHEETS.items():
        write_sheet(wb, name, table_name, headers, rows[name])
    WORKBOOK.parent.mkdir(parents=True, exist_ok=True)
    wb.save(WORKBOOK)
    counts = ", ".join(f"{name}: {len(r)}" for name, r in rows.items())
    print(f"Wrote {WORKBOOK} ({counts})")


if __name__ == "__main__":
    main()
