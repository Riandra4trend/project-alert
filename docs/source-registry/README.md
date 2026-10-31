# Source registry

Planning registry of job portals, specialist boards, company careers APIs and freelance marketplaces that Project Alert may collect from. It records each source's access methods, terms, verification evidence and integration progress.

This is a planning artifact. Runtime behaviour (enabled flag, schedule, cursors, last run) lives in the application database `source` table. Source ids are shared: the nine MVP ids (`remotive`, `arbeitnow`, `remoteok`, `weworkremotely`, `himalayas`, `jobicy`, `freelancer`, `hn-freelancer`, `hn-whoishiring`) match the database rows.

## Files

| File | Purpose |
| --- | --- |
| `sources.json` | Source of truth: `lastUpdated`, `sources` (one object per source) and `coverage` (one object per market) |
| `build_registry.py` | Generates `docs/project-alert-source-registry.xlsx` from `sources.json` |
| `check_registry.py` | Validates the generated workbook and exits non-zero on failure |
| `registry_schema.py` | Sheet names, exact headers, standardized values and paths shared by both scripts |
| `requirements.txt` | Python dependency (openpyxl) |

## Regenerate and check

From the repository root:

```sh
python -m pip install -r docs/source-registry/requirements.txt
make registry        # python docs/source-registry/build_registry.py
make registry-check  # python docs/source-registry/check_registry.py
```

Edit `sources.json`, never the workbook: the workbook is overwritten on every build. Commit both files together.

The check fails when a sheet or header is missing or renamed, a sheet lacks its Excel table or frozen header row, a Source ID in a sub-sheet is unknown or duplicated, a status column holds a non-standard value or lacks its dropdown, a URL cell lacks an http(s) hyperlink, a date cell is not a real `yyyy-mm-dd` date, an MVP id is missing, or any cell contains an em dash.

## Source object

Every source carries:

- Master fields: `id`, `name`, `category`, `opportunityType`, `officialUrl`, `listingUrl`, `regions`, `globalCoverage`, `remoteSupported`, `industries`, `skillsCategories`, `officialApi`, `rssFeed`, `publicListings`, `permittedCollectionMethod`, `authRequired`, `automationTerms`, `rateLimits`, `budgetVisibility`, `verificationStatus`, `integrationStatus`, `priority`, `researchNotes`, `lastVerified`
- `job`: `employmentTypes`, `jobCategories`, `salaryAvailable` (null for freelance-only sources)
- `freelance`: `projectCategories`, `fixedPrice`, `hourly`, `contractConsulting`, `budgetAvailable`, `clientInfo`, `deadline` (null for job-only sources)
- `tracker`: `collectionMethod`, `adapterImplemented`, `authConfigured`, `collectionTested`, `paginationTested`, `normalizationTested`, `dedupTested`, `rateLimitingImplemented`, `errorHandlingImplemented`, `lastSuccessfulRun`, `lastError`, `nextAction`
- `backlog`: `candidateUrl`, `researchStatus`, `unresolvedQuestions`, `potentialAccessMethod`, `technicalRisks`, `nextAction`
- `evidence`: list of `{ "url", "fact" }` pointing at official pages that were actually read
- `assumptions`: free text of statements that could not be confirmed

Standardized values (exact spelling):

- `category`: `Job Portal`, `Freelance Marketplace`, `Specialist Board`, `Company Careers`, `Other`
- `opportunityType`: `Job`, `Freelance Project`, `Both` (a site with both is one entry)
- `verificationStatus`: `Verified`, `Partially Verified`, `Unverified`, `Blocked`, `Deprecated`
- `integrationStatus`: `Not Started`, `Researching`, `In Development`, `Testing`, `Active`, `Blocked`, `Disabled`
- `priority`: `High`, `Medium`, `Low`
- Yes/No fields: `Yes`, `No`, `Partial`, `Unknown`
- Tracker flags: `Yes`, `No` (not yet demonstrated), `Partial`, `Not Applicable`
- `researchStatus`: `Open`, `In Progress`, `Complete`, `Blocked`

Facts confirmed on official pages go in `researchNotes` with an `evidence` entry. Anything unconfirmed is prefixed `Unverified:` and repeated in `assumptions`; the workbook appends `assumptions` to Research Notes with that label. Unknown values are `Unknown` or blank, never guessed.

## How the engineering team updates tracker fields

1. When adapter work starts, set `integrationStatus` to `In Development` (the nine MVP sources already are)
2. As each capability is proven, set the matching `tracker` flag to `Yes`: `adapterImplemented`, `authConfigured` (`Not Applicable` for no-auth sources), `collectionTested`, `paginationTested`, `normalizationTested`, `dedupTested`, `rateLimitingImplemented`, `errorHandlingImplemented`
3. Record `lastSuccessfulRun` as an ISO date (`2026-11-03`) and `lastError` as a short message (empty string when cleared); a non-empty Last Error is highlighted red in the workbook
4. Keep `nextAction` current
5. Move to `Testing` while running against production data, and to `Active` only after the adapter is implemented, tested and demonstrated with a recorded `lastSuccessfulRun`
6. Run `make registry && make registry-check` and commit `sources.json` with the regenerated workbook

## Adding a source

Pick a lower-case slug id, copy an existing object of the same opportunity type, fill every field from official pages only, start at `Unverified` / `Researching`, then regenerate and check. Never bypass logins, CAPTCHAs, paywalls or anti-bot systems, never spoof headers or rotate IPs, and probe at most one or two GET requests per endpoint with the User-Agent `ProjectAlertResearch/0.1 (+https://github.com/Riandra4trend/project-alert)`. A source without a permitted, practical access method is recorded as `Blocked` (or a manual opportunity), never as a working integration.
