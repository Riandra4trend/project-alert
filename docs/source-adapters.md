# Adding a source

A source is collected only through a permitted channel: an official API, a public feed, or public pages whose terms allow automated access. A source that needs a login you do not own, a CAPTCHA, a paywall bypass or evasion of anti-bot protection is not integrated; it stays a blocked or candidate entry in the registry.

## 1. Research and record it

1. Add or update the entry in `docs/source-registry/sources.json`: official and listing URLs, access method, authentication, terms and their URL, rate limits, robots.txt verdict for the exact path, coverage, salary or budget visibility, evidence URLs, and every unverified statement prefixed `Unverified:`
2. Capture one real response with an honest User-Agent and keep it for fixtures
3. `make registry && make registry-check`

Integration status moves Not Started, Researching, In Development, Testing, Active. Active means the adapter is implemented, tested, and has completed a live run through the collection workflow.

## 2. Write the adapter

Adapters live in `apps/api/src/source/infrastructure/adapters/` and implement `TSourceAdapter` (`apps/api/src/source/domain/source-adapter.ts`):

| Member | Meaning |
|---|---|
| `key` | Adapter key, added to `SOURCE_ADAPTER_KEY` in `adapter-keys.ts` |
| `allowedHosts` | Every host the adapter may request; anything else is refused by the fetcher |
| `credential` | `null`, or `{ key, requirement }` with a key from `SOURCE_CREDENTIAL`; a required credential that is missing makes the run `skipped` without counting a failure |
| `collect(context)` | An Effect returning `{ drafts, invalid, pages, warnings }` |

`context` provides:

- `fetch(request)`: the only way to make a request. It enforces the host allowlist, blocks private networks, checks robots.txt, paces requests from the source's rate and crawl delay, applies the timeout and the 5 MB cap, and retries network errors, timeouts and 5xx with exponential backoff and jitter. 401 and 403 fail as `blocked` and are never retried
- `config`: `maxPages`, `maxRecords`, `concurrency`, `settings` (the source's non-secret settings) and `credential`
- `isKnown(id)`: whether a source id is already stored, so incremental adapters skip detail requests
- `now`

Helpers worth reusing:

- `adapter-support.ts`: `fetchJson` (decodes with an Effect `Schema` and fails with `EAdapterParse` on an unexpected shape), `fetchText`, `mapItems`, `withQuery`, `settingNumber`, `settingStrings`, `authHeaders`
- `paged-collect.ts`: page and cursor loops that stop at `maxPages` and `maxRecords`
- `source/domain/normalization`: `buildDraft` fills every `TOpportunityDraft` field from a `TDraftInput`, plus `htmlToText`, `fixMojibake`, `canonicalUrl`, `parseDate`, `parsePlaces` (countries, regions, worldwide), `resolveCompensation`, `annualizeSalary`, `classifyOpportunityType`, `employmentTypeFrom`, `deriveCategory`, `extractSkills` and `assessQuality`

Rules:

- Map only what the source states; unknown stays `null` or `unknown`, and a currency is never guessed from an ambiguous symbol
- Keep the source's URL as `canonicalUrl` and its application link as `applyUrl` when the terms require it
- Classify as a freelance project only what the source labels freelance or independent contractor work
- Do not request personal-data projections and do not store posters' names

Register the adapter in `adapter-registry.ts` and add a catalog entry to `source-catalog.ts` with the documented limits: interval, pages, records, rate per minute, timeout, failure threshold, `attribution` text that satisfies the terms, and `enabledByDefault: false` until it has been verified. The worker and the API insert new catalog entries at startup without touching sources an admin already configured.

## 3. Test it

Trim the captured response into `__fixtures__/` (a few items, short descriptions, no emails, phone numbers or usernames) and test through a fake `fetch` keyed by URL (`adapter-test-support.ts`): field mapping, pagination stop rules, unknown fields staying unknown, classification, and any source quirk. Tests never call live sites.

## 4. Verify live and activate

Enable the source in Operations, Sources, press Run now, and read the run in Collection runs: status, counts, invalid records and errors. When a run succeeds, update the tracker fields and integration status in `sources.json` and regenerate the workbook.
