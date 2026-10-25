# Project Alert: Functional Requirements

Last updated: 2026-10-18 · Living version: [Project Alert PRD on Claude](https://claude.ai/code/artifact/d3858539-e342-49b2-8c6b-c0e90504713d)

Companion documents: [PRD](PRD.md) · [Technical Architecture](technical-architecture.md)

## Conventions

This document lists 205 testable requirements across 17 modules, plus 21 non-functional requirements. Every requirement has a stable ID, a priority and acceptance criteria that QA can verify.

- ID format: `FR-<MODULE>-<NN>` (for example FR-SCR-07); non-functional requirements use `NFR-<NN>`
- Priority: P0 is required for the MVP, P1 ships in v1.1, P2 comes later
- IDs are never reused; a dropped requirement is marked Withdrawn instead of deleted
- "Admin" means a user with the admin role and TOTP enabled; "plan-gated" means the behavior follows the user's entitlements (PRD section 5)
- Every user-facing string exists in Bahasa Indonesia and English
- Service names (`api`, `scraper`, `notifier` and the rest) are defined in [technical-architecture.md](technical-architecture.md)

| Prefix | Module | Owning service |
|---|---|---|
| LP | Landing and marketing site | `site` |
| AUTH | Authentication and accounts | `api` |
| ONB | Onboarding | `web`, `api` |
| CV | CV upload and skill profile | `api`, `ai-worker` |
| PREF | Alert profiles and preferences | `api` |
| SRC | Source registry and compliance | `api`, `scraper` |
| SCH | Scheduler | `scheduler` (Rust) |
| SCR | Scraper engine | `scraper` (Rust) |
| ING | Ingestion pipeline | `ingest` (Rust), `ai-worker` |
| MATCH | Matching engine | `matcher` |
| RTE | Routing and fan-out | `notifier` |
| CH | Delivery channels | `notifier`, `realtime` |
| FEED | Job feed and dashboard | `web`, `api` |
| BILL | Subscription and billing | `api` |
| ADM | Admin console | `web` (admin area), `api` |
| ANL | Analytics and tracking | all services |
| PRIV | Privacy and data rights | `api` |

## FR-LP: Landing page and marketing site

The marketing site is statically generated for search and AI discovery, and it reads plans and sample alerts from the API so marketing never needs a deploy to change a price.

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---|---|
| FR-LP-01 | Pages: home, how it works, monitored sources, pricing, FAQ, blog, contact, legal | P0 MVP | Statically generated; LCP ≤ 2.5 s on a 4G profile; Lighthouse SEO ≥ 95 and accessibility ≥ 95 |
| FR-LP-02 | Primary CTA "Start 7-day free trial" on every page, leading to sign-up | P0 MVP | CTA visible above the fold on mobile and desktop; click tracked as `cta_clicked` |
| FR-LP-03 | Pricing page reads plans and prices from the API | P0 MVP | A price change in admin appears on the site within 10 minutes without a deploy |
| FR-LP-04 | Bahasa Indonesia and English with locale routes (`/id`, `/en`) and `hreflang` tags | P0 MVP | Locale picked from the URL, then the browser header; switcher keeps the current page |
| FR-LP-05 | Public job category pages for SEO, showing title, source, time and an outbound link only | P2 Later | Listed in the sitemap; no full descriptions; can be switched off per source |
| FR-LP-06 | Privacy policy, terms of service and cookie consent | P0 MVP | Links in the footer and sign-up form; consent stored with the policy version |
| FR-LP-07 | SEO basics: `sitemap.xml`, `robots.txt`, Open Graph images, structured data (Organization, SoftwareApplication, FAQPage) | P0 MVP | Structured data passes the Rich Results test; every page has a unique title and description |
| FR-LP-08 | Sample alerts section built from real, anonymised recent matches | P1 v1.1 | Refreshed daily; contains no personal data and no client names |
| FR-LP-09 | First-touch attribution: UTM parameters and referrer captured and stored on sign-up | P0 MVP | UTM values appear on the user record and in analytics for 100% of tagged visits |
| FR-LP-10 | Newsletter or waitlist form with double opt-in | P1 v1.1 | Address is stored only after the confirmation link is clicked |

## FR-AUTH: Authentication and accounts

Users sign in with Google or a one-time email code; there are no passwords. Sessions are server-side, and admin access always needs TOTP.

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---|---|
| FR-AUTH-01 | Sign up and sign in with Google OAuth | P0 MVP | New account created with the verified Google email; returning users land on the dashboard in one click |
| FR-AUTH-02 | Sign up and sign in with a 6-digit email one-time code | P0 MVP | Code valid for 10 minutes and single use; maximum 5 attempts per 15 minutes per email and per IP |
| FR-AUTH-03 | Server-side sessions in secure cookies | P0 MVP | Cookie is httpOnly, Secure, SameSite=Lax; 30-day rolling expiry; sign-out invalidates the session on the server |
| FR-AUTH-04 | Account linking by verified email | P0 MVP | Google and email sign-in with the same verified address resolve to one account |
| FR-AUTH-05 | Sign out of all devices | P1 v1.1 | Every session of the user is revoked within 1 minute |
| FR-AUTH-06 | Roles: `user`, `support` (read-only admin), `admin` | P0 MVP | Permissions enforced on the server for every admin endpoint; a forbidden call returns 403 and is logged |
| FR-AUTH-07 | Mandatory TOTP 2FA for `support` and `admin`, with 10 recovery codes | P0 MVP | Admin endpoints reject sessions without a completed 2FA step |
| FR-AUTH-08 | Account settings: display name, locale, timezone (auto-detected), email change with re-verification | P0 MVP | Email change takes effect only after the new address is verified; old address is notified |
| FR-AUTH-09 | Self-service account deletion | P0 MVP | Access revoked immediately; personal data purged as defined in FR-PRIV-05; confirmation email sent |
| FR-AUTH-10 | Bot protection on sign-up and OTP requests (Cloudflare Turnstile) | P0 MVP | Invisible challenge for normal users; OTP send blocked after 3 failed challenges from one IP in 10 minutes |
| FR-AUTH-11 | Phone number verification by one-time code | P1 v1.1 | Required before WhatsApp alerts; verified number is unique across accounts for trial deduplication |

## FR-ONB: Onboarding and trial start

Onboarding takes a new user from sign-up to a populated feed in under 5 minutes, and finishing it starts the trial.

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---|---|
| FR-ONB-01 | Four-step wizard: upload CV, confirm profile, set preferences, connect channels | P0 MVP | Step indicator visible; back and next keep entered data; median completion time ≤ 5 minutes in usability tests |
| FR-ONB-02 | Manual path without a CV | P0 MVP | User picks roles and skills from taxonomy autocomplete and reaches the same confirmation step |
| FR-ONB-03 | Trial starts when onboarding completes | P0 MVP | `trial_ends_at` = completion time + configured trial days; a user who already had a trial is not given another |
| FR-ONB-04 | Feed backfill on completion | P0 MVP | Matching jobs from the last 30 days appear within 60 seconds; if none, the empty state suggests widening specific filters |
| FR-ONB-05 | Telegram connect inside the channel step using a deep link and QR code | P0 MVP | The step shows "Connected" within 5 seconds of the user pressing Start in the bot |
| FR-ONB-06 | Progress saved per step | P1 v1.1 | A user who leaves resumes at the last unfinished step on the next sign-in |
| FR-ONB-07 | Reminder emails at 24 and 72 hours for incomplete onboarding | P1 v1.1 | At most 2 reminders; none after completion or unsubscribe |
| FR-ONB-08 | Funnel events for every step (see FR-ANL) | P0 MVP | Each step emits `onboarding_step_viewed` and `onboarding_step_completed` with the step name |

## FR-CV: CV upload, parsing and skill profile

A CV becomes a structured skill profile that the user confirms; the confirmed profile, not the raw CV, drives matching.

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---|---|
| FR-CV-01 | Upload a CV as PDF or DOCX, up to 5 MB | P0 MVP | Type checked by magic bytes, not extension; other types rejected with a clear message; file scanned with ClamAV before parsing |
| FR-CV-02 | Private, encrypted storage | P0 MVP | Object key is a random UUID; bucket is private; downloads use signed URLs valid for 5 minutes |
| FR-CV-03 | Asynchronous parsing with visible progress | P0 MVP | Upload returns at once; UI shows Parsing, Ready or Failed; p95 parse time ≤ 30 seconds |
| FR-CV-04 | Structured extraction by LLM: headline, up to 3 roles, skills (name, years, level, evidence snippet), seniority, total years, languages, location, timezone, industries, portfolio links, expected rate (optional) | P0 MVP | Output validated against a JSON Schema; one retry on invalid output, then the manual path; skill recall ≥ 90% on a labelled set of 50 CVs |
| FR-CV-05 | Skill and role normalization to the taxonomy | P0 MVP | "ReactJS" and "React.js" map to React; unknown skills go to the admin review queue and still show to the user |
| FR-CV-06 | Profile confirmation screen | P0 MVP | User can add, remove, mark skills as core or supporting, and edit roles and seniority before saving |
| FR-CV-07 | Profile embedding | P0 MVP | Embedding is computed within 30 seconds of each confirmed save and used by matching |
| FR-CV-08 | CV versions with a change summary | P1 v1.1 | A new upload creates a version and shows what changed, such as "3 new skills found" |
| FR-CV-09 | Explicit consent before upload | P0 MVP | Upload is disabled until the user ticks a consent box that names the purpose and the AI subprocessor |
| FR-CV-10 | Delete the CV at any time | P0 MVP | File and extracted text are removed within 1 hour; the confirmed skill profile stays |
| FR-CV-11 | Scanned PDFs read through the model's page-image understanding | P1 v1.1 | Usable profile produced for at least 9 of 10 scanned test CVs |
| FR-CV-12 | Parse quota for cost control | P0 MVP | Maximum 5 CV parses per user per day; the sixth attempt shows when the quota resets |

## FR-PREF: Alert profiles and preferences

An alert profile is a saved search built on the skill profile: it adds hard filters, a score threshold, a frequency and channels. Hard filters always beat the score.

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---|---|
| FR-PREF-01 | Alert profile fields: name, target roles, required skills, extra keywords, excluded keywords | P0 MVP | An excluded keyword removes a job whatever its score; keywords match title and description, case-insensitive |
| FR-PREF-02 | Hard filters: job type (project, contract, full-time, part-time), work mode (remote, hybrid, onsite), countries, timezone overlap, posting language, minimum budget in any currency, sources | P0 MVP | Jobs that fail a hard filter are never matched; budgets compare in IDR using the job's stored FX rate |
| FR-PREF-03 | Threshold presets: Strict 75, Balanced 60, Broad 45 | P0 MVP | Balanced by default; a change triggers a feed recompute (FR-MATCH-03) |
| FR-PREF-04 | Frequency per profile: instant, hourly summary, daily at a chosen time, weekly on a chosen day | P0 MVP | Instant is plan-gated; times use the user's timezone |
| FR-PREF-05 | Quiet hours | P1 v1.1 | Instant alerts in the window are held and sent as one summary when it ends |
| FR-PREF-06 | Daily cap on instant alerts (default 30, max 100) | P0 MVP | Alerts over the cap go to the next digest, never dropped |
| FR-PREF-07 | Several alert profiles per user within the plan quota | P0 MVP | Creating one over quota shows an upgrade prompt; a job matching two profiles is delivered once |
| FR-PREF-08 | Channels per profile | P0 MVP | Each profile picks from the user's connected, plan-allowed channels |
| FR-PREF-09 | Live preview while editing: jobs this profile would have matched in the last 7 days | P1 v1.1 | Preview count and top 5 jobs update within 2 seconds of a change |
| FR-PREF-10 | Pause all alerts until a date (vacation mode) | P1 v1.1 | No alerts or digests are sent while paused; the feed keeps updating |

## FR-SRC: Source registry and compliance

Every monitored site is a row in the source registry, and no source can run until an admin has approved its compliance review.

**Compliance principles**

- Official channels first: public APIs, RSS or Atom feeds, sitemaps, partner feeds; HTML only where the terms allow it
- Respect robots.txt and published rate limits, with an honest User-Agent that carries a contact URL
- Never log in with user accounts, never bypass CAPTCHAs, paywalls or anti-bot systems, never rotate IPs to evade a block
- Store what matching needs (title, summary, metadata, link) and always show source attribution; full descriptions are never republished publicly

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---|---|
| FR-SRC-01 | Source registry CRUD in the admin console | P0 MVP | Create, edit, pause and archive a source; changes apply at the next scheduler tick without a deploy |
| FR-SRC-02 | Compliance workflow: `pending`, `approved` or `rejected`, with ToS URL, robots.txt snapshot, notes, reviewer and date | P0 MVP | Approval requires all fields; re-review is requested automatically every 6 months |
| FR-SRC-03 | A source can be enabled only when `approved` | P0 MVP | Enable control disabled in the UI; the API rejects the change with a typed error |
| FR-SRC-04 | Per-source configuration: access type (`api`, `rss`, `html`, `headless`), interval, priority P1 to P3, rate limit, concurrency, timeout, adapter and version, category, region, language, secret reference | P0 MVP | Values validated on save (interval ≥ 5 minutes, rate limit ≥ 1 request per minute) |
| FR-SRC-05 | Declarative selector adapters for simple HTML sources (YAML: list selector, field selectors, pagination) editable in admin with a dry-run preview | P1 v1.1 | A new simple source goes live without a code change; preview shows parsed items without saving them |
| FR-SRC-06 | One-click takedown | P0 MVP | Source disabled and its jobs hidden from feeds and alerts within 5 minutes; action audited |
| FR-SRC-07 | Source attribution on every job card and alert | P0 MVP | Source name and outbound link shown on 100% of jobs |
| FR-SRC-08 | API credentials kept in the secret manager and referenced by key | P0 MVP | No secret value is stored in PostgreSQL or shown in the admin UI after saving |
| FR-SRC-09 | Change history per source | P1 v1.1 | Every configuration change shows who, when, and the before and after values |

**Initial source candidates** (from general knowledge, not yet verified; each must pass FR-SRC-02 before use)

| Source | Category | Expected access | Note |
|---|---|---|---|
| Remotive | Remote jobs | Public API | Check request limits and attribution rules |
| Remote OK | Remote jobs | Public JSON API | Believed to require attribution and a backlink |
| We Work Remotely | Remote jobs | RSS | Check feed terms |
| Arbeitnow | Jobs | Public API | Check terms |
| Himalayas | Remote jobs | Public API | Check terms |
| Hacker News "Who is hiring" | Tech jobs | Official HN API | Monthly thread, comment parser needed |
| Freelancer.com | Freelance projects | Official developer API | App registration needed |
| Upwork | Freelance projects | Official GraphQL API with approval | Public RSS feeds were discontinued around 2024 |
| Projects.co.id, Sribulancer | Indonesian freelance projects | Unknown | Check terms or propose a partnership |
| Glints, JobStreet, Kalibrr, Dealls | Indonesian jobs | Unknown | Check terms; a partnership is safer |
| LinkedIn | Jobs | Not used | User Agreement prohibits scraping |

## FR-SCH: Scheduler

The scheduler only decides when work happens; it publishes messages to RabbitMQ and never does the work itself. One leader runs at a time, and every task is safe to run twice.

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---|---|
| FR-SCH-01 | Leader election through a Redis lock (lease 30 s, renewed every 10 s) | P0 MVP | With two replicas running, exactly one publishes; killing the leader hands over within 30 seconds |
| FR-SCH-02 | Scrape tick every 15 seconds: select enabled, unpaused sources with `next_run_at` ≤ now, ordered by priority, and publish `scrape.run` | P0 MVP | Scheduling lag (now minus `next_run_at`) p95 ≤ 30 seconds under 500 sources |
| FR-SCH-03 | Per-source run lock in Redis | P0 MVP | Load test shows no overlapping runs for one source; lock TTL = 2 × p95 run duration, minimum 2 minutes |
| FR-SCH-04 | Next run = now + interval ± 10% jitter; after a failure the interval doubles per consecutive failure, capped at 6 hours | P0 MVP | Runs spread across the minute; backoff resets after one success |
| FR-SCH-05 | Task catalog stored in PostgreSQL with cron expressions: digest dispatch (every minute), trial expiry (every 5 minutes), renewal reminders (hourly), job TTL expiry (hourly), FX rates (daily), snapshot cleanup (daily), CV retention purge (daily), billing reconciliation (daily), source re-review reminders (weekly) | P0 MVP | Each task publishes one message per run with a run key `task:{name}:{slot}` |
| FR-SCH-06 | Catch-up after downtime runs each missed task once, not once per missed slot | P0 MVP | After a 1-hour outage, the hourly task runs once and the minute task runs once |
| FR-SCH-07 | Admin controls per task: pause, resume, run now, last 20 runs with duration and outcome | P1 v1.1 | Run now publishes within 5 seconds and appears in the history |
| FR-SCH-08 | Scheduler metrics: due sources, scheduling lag, messages published, leader identity | P0 MVP | Exposed on `/metrics` and alerting when lag p95 > 2 minutes for 10 minutes |

## FR-SCR: Scraper engine

The scraper is a Rust service that consumes `scrape.run` messages, runs the source's adapter within its limits, and publishes raw job items. It never writes jobs to PostgreSQL directly.

**One run, step by step**

1. Consume `scrape.run`, take the source config from the message, and confirm the run lock is still held
2. Fetch the newest list page with conditional headers (ETag, If-Modified-Since); a 304 ends the run as `succeeded` with 0 new items
3. Walk list pages until 5 already-known items appear or the page limit (default 5) is reached
4. Fetch detail pages only for new or changed items
5. Store each raw response in object storage and keep its content hash
6. Map each item to `RawJobItem` v1, validate it, and publish to `jobs.raw`
7. Close the run with status `succeeded`, `partial`, `failed` or `blocked`, record statistics, release the lock

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---|---|
| FR-SCR-01 | Consume `scrape.run` with prefetch equal to worker concurrency; ack only after results are published | P0 MVP | Killing a worker mid-run redelivers the message; no item is lost or published twice (dedup in FR-ING-05) |
| FR-SCR-02 | Adapter interface with `list` and `detail` operations; types `api`, `rss`, `html` | P0 MVP | New adapters are added without changing the runtime; each adapter declares its version |
| FR-SCR-03 | HTTP client: rustls TLS, gzip and brotli, 20 s timeout, honest User-Agent with contact URL, cookies off unless an API needs auth | P0 MVP | Verified by an integration test against a local mock server |
| FR-SCR-04 | robots.txt fetched, parsed and cached in Redis for 24 hours | P0 MVP | A disallowed path is never requested; the attempt is logged as a run warning |
| FR-SCR-05 | Per-domain rate limit shared across all workers (Redis GCRA) plus a per-worker concurrency cap | P0 MVP | With 10 workers, requests to one domain never exceed its configured rate in a 1-minute window |
| FR-SCR-06 | Conditional request validators (ETag, Last-Modified) stored in Redis per URL | P0 MVP | Unchanged list pages return 304 and are not parsed |
| FR-SCR-07 | Incremental crawl with a per-source "seen" set in Redis (30-day TTL) | P0 MVP | Run stops after 5 known items or the page limit, whichever comes first |
| FR-SCR-08 | Detail fetch only for new or changed items, detected by content hash | P0 MVP | Re-running a source with no changes performs 0 detail requests |
| FR-SCR-09 | Raw snapshots stored gzipped in object storage for 14 days | P0 MVP | Snapshot opens from the run log in admin; lifecycle rule deletes it after 14 days |
| FR-SCR-10 | Output `RawJobItem` v1 to `jobs.raw` | P0 MVP | Fields: source_id, external_id, url, title, description_html, client_or_company, budget_text, posted_at, location_text, tags, snapshot_key, content_hash, scraped_at; invalid items logged with the reason and skipped |
| FR-SCR-11 | Error handling: 5xx and timeouts retried 3 times with exponential backoff; 429 and 403 honour Retry-After and mark the run `blocked` | P0 MVP | No IP rotation or header spoofing is ever used to get past a block |
| FR-SCR-12 | Auto-pause after 5 consecutive failed runs | P0 MVP | Source set to paused and admins notified by email and Telegram within 1 minute |
| FR-SCR-13 | Run record per execution | P0 MVP | Stores status, start and end time, HTTP status counts, items found, new, failed, bytes downloaded |
| FR-SCR-14 | Zero-yield detection | P0 MVP | 3 successful runs in a row with 0 items on a source that averaged ≥ 1 item per run over 7 days raises an admin alert |
| FR-SCR-15 | Contract tests per adapter using stored fixture snapshots (`insta` snapshot tests) | P0 MVP | CI fails when an adapter returns 0 items or drops a required field for its fixtures |
| FR-SCR-16 | Graceful shutdown | P0 MVP | On SIGTERM the worker stops consuming, finishes in-flight runs within 30 seconds and requeues the rest |
| FR-SCR-17 | Headless rendering for permitted JavaScript sites through a Chromium pool over CDP | P1 v1.1 | 30-second page budget; images and fonts blocked; browser context closed after every run |
| FR-SCR-18 | Adapter dry run from admin over gRPC | P1 v1.1 | Admin sees parsed items and timing for a source without anything being saved or published |

## FR-ING: Ingestion pipeline

Raw items become clean, deduplicated, enriched jobs in two hops: the Rust `ingest` service normalizes, deduplicates and stores them, then the `ai-worker` enriches them and emits `job.ready`, which starts matching. Every step is idempotent because RabbitMQ delivers at least once.

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---|---|
| FR-ING-01 | Consume `jobs.raw` idempotently by (`source_id`, `external_id`, `content_hash`) | P0 MVP | Replaying the same message creates no new rows and no new events |
| FR-ING-02 | Normalize: canonical URL (tracking parameters and fragments removed), HTML sanitized to text, language detected, dates to UTC (`posted_at`, else `first_seen_at`), location to ISO country plus remote flag | P0 MVP | URLs that differ only by `utm_*` resolve to one job; sanitizer strips scripts and inline handlers |
| FR-ING-03 | Budget parsing into type (fixed, hourly, monthly salary), min, max and currency, converted to IDR and USD with the day's FX rate | P0 MVP | ≥ 95% of budgets parsed correctly on a 200-job labelled set; FX rate and date stored per job |
| FR-ING-04 | Dictionary extraction of skills and role category (Aho-Corasick over taxonomy aliases) with a confidence score | P0 MVP | Runs in ≤ 5 ms per job p95; confidence below the threshold marks the job for LLM enrichment |
| FR-ING-05 | Dedup level 1: unique (`source_id`, `external_id`), fallback canonical URL | P0 MVP | Database constraint prevents duplicates; existing jobs are updated, not inserted |
| FR-ING-06 | Dedup level 2 across sources: SimHash of normalized title, client and description; Hamming distance ≤ 3 joins the same cluster | P0 MVP | Cross-source duplicate leakage < 2% in the weekly sample review; threshold configurable in admin |
| FR-ING-07 | Upsert job and write a `job.enrich` event to the transactional outbox in the same transaction | P0 MVP | No event is published for a rolled-back write, and no committed job lacks its event |
| FR-ING-08 | AI enrichment in `ai-worker`: LLM extraction of skills, seniority and job type when dictionary confidence is low; embedding for every job | P0 MVP | Skill precision ≥ 85% on a labelled set; cost per job recorded |
| FR-ING-09 | Enrichment cache keyed by description hash | P0 MVP | A re-crawled, unchanged job never calls the LLM or embedding API again |
| FR-ING-10 | Scam and quality scoring: rule signals (deposit or transfer requests, off-platform contact, implausible budget) plus a model score | P0 MVP | Flagged jobs skip instant alerts and enter the admin review queue |
| FR-ING-11 | Emit `job.ready` after enrichment, or after 60 seconds with dictionary-only data if enrichment is slow | P0 MVP | An AI provider outage delays matching by at most 60 seconds and never stops it |
| FR-ING-12 | Lifecycle: a job closes when the source marks it closed, when it is missing from 2 consecutive full list crawls, or at TTL (14 days for projects, 45 days for jobs) | P0 MVP | Closed jobs leave the feed and are never alerted |
| FR-ING-13 | Material updates (budget, status, deadline) emit `job.updated` | P0 MVP | Updates refresh feed cards; they never trigger a second alert |
| FR-ING-14 | Retention: full description purged 90 days after close; metadata kept 12 months | P1 v1.1 | Nightly job enforces it; analytics keep working on metadata |
| FR-ING-15 | Bulk re-enrichment through the Message Batches API with a cost cap | P1 v1.1 | Admin picks a date range and model; the run stops when the cap is reached |
| FR-ING-16 | User reports (scam or already closed) | P1 v1.1 | 3 reports from different users hide the job until an admin reviews it |

## FR-MATCH: Matching engine

Matching runs in two directions: each `job.ready` event is matched against every active alert profile, and each new or edited profile is matched against the last 30 days of jobs. Both directions share one scoring function.

**Score**

```latex
\text{score} = 100 \times \left(0.45\,S_{\text{skill}} + 0.25\,S_{\text{semantic}} + 0.15\,S_{\text{role}} + 0.10\,S_{\text{level}} + 0.05\,S_{\text{fresh}}\right) - P_{\text{required}}
```

| Component | How it is computed (0 to 1, except the penalty) |
|---|---|
| S skill | Weight of the job's skills the user has, divided by the total weight of the job's skills; required skills weigh 2, others 1; a supporting skill on the user side counts 0.7 |
| S semantic | Cosine similarity of profile and job embeddings, rescaled to 0 to 1 |
| S role | 1 for the same role category, 0.5 when only the parent category matches |
| S level | 1 when seniority matches, 0.5 one level apart |
| S fresh | 1 for jobs under 1 hour old, falling linearly to 0 at 7 days; mostly affects backfill |
| P required | 10 points per required job skill the user lacks, capped at 30 |

Weights are a starting point, stored as versioned configuration and calibrated against feedback data.

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---|---|
| FR-MATCH-01 | Job-driven matching on `job.ready`: SQL hard filters, then candidates from skill overlap (GIN index on profile skill IDs) united with the 500 nearest profiles by embedding (pgvector HNSW), then scoring | P0 MVP | One job matched against 50,000 active profiles in ≤ 5 seconds p95 |
| FR-MATCH-02 | Scoring function as defined above, shared by both directions | P0 MVP | Unit tests cover every component and the penalty cap; identical inputs give identical scores |
| FR-MATCH-03 | Profile-driven backfill on onboarding or preference change | P0 MVP | Last 30 days recomputed in ≤ 60 seconds; stale matches below the new threshold are removed from the feed |
| FR-MATCH-04 | Hard filters always win over the score | P0 MVP | Property test: no match ever violates an excluded keyword, job type, mode, country, language or budget filter |
| FR-MATCH-05 | Explanation stored with every match | P0 MVP | Up to 3 matched skills, missing required skills, and budget, rendered as "Match 82: React, Next.js, Tailwind. Missing: GraphQL" |
| FR-MATCH-06 | One match per (alert profile, cluster) | P0 MVP | Unique constraint; replayed events never create a second match |
| FR-MATCH-07 | Feedback actions: relevant, not relevant (with optional reason), hide this client, already applied | P0 MVP | One tap from the feed, Telegram buttons or email links; stored with the match and score version |
| FR-MATCH-08 | Feedback-derived filters | P0 MVP | "Hide this client" removes that client's future jobs for the user immediately |
| FR-MATCH-09 | Matches published to the router in batches of up to 500 users through the outbox (`match.created`) | P0 MVP | A job matching 20,000 users produces 40 messages, not 20,000 |
| FR-MATCH-10 | Weights and thresholds editable in admin as versioned config | P1 v1.1 | Change takes effect without a deploy and can be rolled back to any previous version |
| FR-MATCH-11 | Score debugger in admin for "user X against job Y" | P1 v1.1 | Shows every component, the penalty and which filter rejected the pair |
| FR-MATCH-12 | Personalised weights learned from each user's feedback | P2 Later | Relevance for users with ≥ 20 feedback events beats the baseline in an A/B test |
| FR-MATCH-13 | LLM re-ranking of candidates near the threshold | P2 Later | Pro only, behind a daily cost cap, measured against an eval set before launch |

## FR-RTE: Notification routing and fan-out

The `notifier` routes every match to exactly one path: an instant alert on each allowed channel, a digest slot, or nothing. This is where the subscriber difference is enforced: Trial and Pro get instant alerts, Free waits for the feed delay and the digest.

**Routing rules** (evaluated in order; the first rule that applies decides)

| # | Condition | Route |
|---|---|---|
| 1 | Job is flagged as scam, closed or taken down | Drop |
| 2 | This cluster was already delivered to this user on this channel | Skip (idempotency) |
| 3 | All alerts paused (vacation mode) | Feed only |
| 4 | User is on Free | Feed after 24 hours; candidate for the daily top-5 digest |
| 5 | Profile frequency is not instant | `digest_buffer` for the user's next slot |
| 6 | Inside the user's quiet hours | `digest_buffer`, released when quiet hours end |
| 7 | Daily instant cap reached | Next digest |
| 8 | Otherwise (Trial or Pro, instant) | `deliver.<channel>` for every connected, allowed channel of the profile |

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---|---|
| FR-RTE-01 | Rule engine implementing the table above | P0 MVP | Each match stores exactly one route decision with the rule number |
| FR-RTE-02 | Entitlements checked again at send time, not only at match time | P0 MVP | A user who downgrades while messages are queued receives no instant alert after the downgrade |
| FR-RTE-03 | Idempotency key `hash(user_id, cluster_id, channel)`: Redis `SET NX` fast path (7-day TTL) backed by a unique constraint in `deliveries` | P0 MVP | Replaying any message never produces a second alert |
| FR-RTE-04 | Fan-out: consume `match.created` batches, split per channel, publish to `deliver.<channel>` | P0 MVP | A job matching 20,000 users is fully delivered in ≤ 2 minutes p95 |
| FR-RTE-05 | One queue per channel | P0 MVP | A WhatsApp provider outage leaves email and Telegram latency unchanged |
| FR-RTE-06 | Instant alerts take priority over digests | P0 MVP | Digest traffic never delays instant alerts by more than 10 seconds |
| FR-RTE-07 | Daily cap counter per user in Redis, keyed by the user's local date | P0 MVP | Counter resets at local midnight; over-cap matches land in the next digest |
| FR-RTE-08 | Quiet-hours hold and release | P1 v1.1 | Held matches are sent as one summary within 5 minutes of the window ending |
| FR-RTE-09 | Staleness guard | P0 MVP | An instant alert not delivered within 30 minutes of matching moves to the next digest |
| FR-RTE-10 | Digest builder per user and slot: top matches by score, one per cluster | P0 MVP | Sent within 10 minutes of the chosen local time; empty digests are not sent; Free digest capped at 5 jobs |
| FR-RTE-11 | Free feed delay through a `visible_at` timestamp on matches | P0 MVP | Free users see a match only after `matched_at + 24 h`; upgrading reveals hidden matches immediately |
| FR-RTE-12 | A cluster matched by several profiles of one user is delivered once | P0 MVP | The single alert lists the matching profile names |
| FR-RTE-13 | Burst batching per user and channel | P1 v1.1 | More than 3 instant alerts within 30 seconds are merged into one "N new matches" message |

## FR-CH: Delivery channels

Email, Telegram and in-app live alerts ship in the MVP; web push and WhatsApp follow in v1.1. Each channel has its own worker pool, rate limits, retries and failure handling.

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---|---|
| FR-CH-01 | Alert content: title, source, job type, budget (original currency and IDR), location or remote, posted time, score and reason, Open, Save and Not relevant actions, settings link | P0 MVP | Same content model rendered per channel; snapshot tests per template |
| FR-CH-02 | Email through Amazon SES with React Email templates, sent from a dedicated alerts subdomain | P0 MVP | SPF, DKIM and DMARC pass; sign-in codes use a separate subdomain so alert reputation never blocks login |
| FR-CH-03 | One-click unsubscribe (`List-Unsubscribe` and `List-Unsubscribe-Post`) per email category | P0 MVP | Takes effect within 1 minute; other categories unaffected |
| FR-CH-04 | Bounce and complaint handling from SES notifications | P0 MVP | Hard bounce disables the email channel; complaint unsubscribes from alerts |
| FR-CH-05 | Telegram connect through a single-use deep-link token (15-minute expiry); disconnect with `/stop` or from settings | P0 MVP | Chat ID stored encrypted; a reused or expired token is rejected with a clear bot reply |
| FR-CH-06 | Telegram messages with inline buttons; callbacks handled by the bot webhook | P0 MVP | Button feedback acknowledged within 1 second |
| FR-CH-07 | Telegram rate limits respected (roughly 30 messages per second overall and 1 per second per chat; confirm against the Bot API docs) | P0 MVP | No 429 responses under a 20,000-user fan-out test; a 403 (bot blocked) disables the channel |
| FR-CH-08 | In-app notification center with unread count | P0 MVP | Notifications kept 90 days; mark one or all as read |
| FR-CH-09 | Live in-app updates over Server-Sent Events from the `realtime` service, fed by Redis pub/sub channel `user:{id}` | P0 MVP | New alert visible ≤ 5 seconds after sending; reconnect with `Last-Event-ID` replays missed items |
| FR-CH-10 | Web push (VAPID) through the PWA service worker | P1 v1.1 | Works in current Chrome, Edge, Firefox and Safari; expired subscriptions removed on 404 or 410 |
| FR-CH-11 | WhatsApp through the WhatsApp Business Platform (Cloud API) with approved templates; Pro only, explicit opt-in, daily cap | P1 v1.1 | Opt-in stored with time and source; business-initiated messages outside the service window use approved templates only |
| FR-CH-12 | Tracked redirect `/r/{token}` for every outbound link | P0 MVP | Click recorded, then 302 to the source in ≤ 200 ms; token unguessable and valid 30 days |
| FR-CH-13 | Delivery status lifecycle: `queued`, `sent`, `delivered`, `opened`, `clicked`, `failed`, `bounced`, updated from provider webhooks | P0 MVP | Status visible per delivery in admin; webhook signatures verified |
| FR-CH-14 | Retries: 3 attempts at 1, 5 and 15 minutes through TTL retry queues, then digest fallback and DLQ | P0 MVP | No alert disappears: it is delivered, moved to a digest, or in the DLQ |
| FR-CH-15 | Permanent failure disables only that channel and tells the user through another channel | P0 MVP | User sees a reconnect prompt in the dashboard |
| FR-CH-16 | Templates in Bahasa Indonesia and English with preview and test send in admin | P0 MVP | Copy lives in the message catalog, not in worker code; admin test send arrives within 1 minute |

## FR-FEED: Job feed and user dashboard

The dashboard is a single-page app centred on the matched-job feed; even Free users always have a list of jobs, which keeps them engaged until they upgrade.

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---|---|
| FR-FEED-01 | Feed of matched jobs as cards: title, source, budget, job type, posted time, score and reason | P0 MVP | First page ≤ 1 second p95; 20 cards per page with cursor pagination |
| FR-FEED-02 | Filters (score, job type, budget, source, date, alert profile) and sort (newest, best match) | P0 MVP | Filters reflected in the URL so a view can be bookmarked |
| FR-FEED-03 | Full-text search within the user's matches (PostgreSQL full-text, Indonesian and English) | P0 MVP | Results in ≤ 300 ms p95 for a user with 5,000 matches |
| FR-FEED-04 | Job detail: summary, required skills compared with the user's skills, all sources in the cluster, link to the original | P0 MVP | Missing skills highlighted; outbound links use the tracked redirect |
| FR-FEED-05 | Save, hide and mark as applied | P0 MVP | State syncs across devices within 5 seconds; hidden jobs never return to the feed |
| FR-FEED-06 | Application tracker board: Saved, Applied, Interview, Won, Lost, with notes | P1 v1.1 | Drag or pick a status; notes saved per job |
| FR-FEED-07 | Plan gating for Free users | P0 MVP | Feed shows "N new matches unlock in X hours" with an upgrade button; no hidden job details leak through the API |
| FR-FEED-08 | Trial status banner with days left | P0 MVP | Visible from day 1; turns into an upgrade prompt on the last 2 days |
| FR-FEED-09 | Settings: profile and CV, alert profiles, channels, plan and billing, privacy | P0 MVP | Every change confirmed; privacy area links to export and deletion (FR-PRIV) |
| FR-FEED-10 | Responsive, mobile-first layout that meets WCAG 2.1 AA | P0 MVP | Usable at 360 px width; axe checks pass in CI |
| FR-FEED-11 | Installable PWA | P1 v1.1 | Meets Chrome install criteria; app icon and splash screen present |
| FR-FEED-12 | Weekly insights: matches received, opened and applied, plus the most-demanded skills the user lacks | P2 Later | Shown on the dashboard and in the weekly digest |
| FR-FEED-13 | Empty and error states with next steps | P0 MVP | Every empty state names one concrete action, such as widening a specific filter |

## FR-BILL: Subscription, trial lifecycle and payments

Payments run through Xendit so Indonesian users can pay with QRIS, virtual accounts, e-wallets or cards. The MVP sells prepaid periods (1, 3 or 12 months) with reminders, which works for every payment method; automatic renewal for cards and linked e-wallets follows in v1.1.

**Subscription states**

| Status | Entered when | Access |
|---|---|---|
| `trialing` | Onboarding completes and the user never had a trial | Pro until `trial_ends_at` |
| `active` | A payment is confirmed | Pro until `current_period_end` |
| `past_due` | An automatic renewal fails (v1.1) | Pro during a 3-day grace period, with daily reminders |
| `canceled` | The user cancels | Pro until the period ends, then `free` |
| `free` | A trial or paid period ends without payment | Free plan |

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---|---|
| FR-BILL-01 | Plan catalog in PostgreSQL: code, name, price in IDR, period in months, entitlements as JSON | P0 MVP | Admin edits plans without a deploy; site and app read the same catalog |
| FR-BILL-02 | Checkout through a Xendit hosted invoice for a prepaid period | P0 MVP | QRIS, virtual account, e-wallet and card work in sandbox and production; on success the user returns to the dashboard with Pro active |
| FR-BILL-03 | Automatic renewal for cards and linked e-wallets through Xendit recurring payments | P1 v1.1 | Renewal charged at period end; a failure moves the subscription to `past_due` |
| FR-BILL-04 | Secure, idempotent payment webhooks | P0 MVP | Callback token verified; raw event stored; duplicate event IDs ignored; endpoint answers 200 within 2 seconds and processes asynchronously |
| FR-BILL-05 | One entitlement service, `getEntitlements(userId)`, used by the API, matcher and notifier | P0 MVP | Cached in Redis for 60 seconds and invalidated on every subscription change; live alerts resume ≤ 1 minute after payment |
| FR-BILL-06 | Subscription state machine as in the table above | P0 MVP | Every transition stored with time and cause; illegal transitions rejected |
| FR-BILL-07 | Reminders: trial on day 5 and 7; renewal 7, 3 and 1 day before the period ends | P0 MVP | Sent by email and in-app; never to users who already renewed |
| FR-BILL-08 | Grace period for failed renewals | P1 v1.1 | 3 days of Pro access, then `free` |
| FR-BILL-09 | Invoices and receipts | P0 MVP | Sequential invoice numbers; PDF downloadable from the billing page and attached to the receipt email |
| FR-BILL-10 | Self-service cancellation | P0 MVP | Pro access continues to period end; optional reason captured |
| FR-BILL-11 | Buying again while active extends the current period | P0 MVP | New period starts at the old `current_period_end`, not at the payment date |
| FR-BILL-12 | Daily reconciliation against the Xendit API | P1 v1.1 | Any mismatch between Xendit and local records is reported to admins |
| FR-BILL-13 | Promo codes (percent or fixed, expiry, redemption cap) and referrals (+7 days of Pro for both sides after the friend pays) | P1 v1.1 | Codes validated at checkout; referral credit applied once per referred user |
| FR-BILL-14 | Refunds and manual extensions by admin | P1 v1.1 | Recorded in the audit log with a reason |
| FR-BILL-15 | Tax (PPN) shown and recorded according to current rules | P0 MVP | Rules confirmed with a tax adviser before paid launch |
| FR-BILL-16 | Global card payments through a merchant of record (for example Paddle) if the global market is opened | P2 Later | Same entitlement service; prices in USD |

## FR-ADM: Admin console

The admin console lets two or three people run the platform day to day: fix sources, clean data, help users and watch the queues, without shell access or deploys.

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---|---|
| FR-ADM-01 | Operations home: failing sources, queue depths, DLQ size, delivery success rate, sign-ups today, MRR | P0 MVP | Loads in ≤ 2 seconds; every tile links to its detail page |
| FR-ADM-02 | Sources: list with status, compliance, 24-hour and 7-day health, run log with snapshots, Run now, Pause, Takedown | P0 MVP | Failing sources sort to the top; every action audited |
| FR-ADM-03 | Scheduler tasks page (FR-SCH-07) | P1 v1.1 | Pause, resume and run now per task with run history |
| FR-ADM-04 | Jobs: search, raw and normalized data side by side, flag or unflag scam, hide, delete | P0 MVP | Hiding a job cancels its unsent alerts within 1 minute |
| FR-ADM-05 | Review queues: scam-flagged jobs, unknown skills, user reports | P0 MVP | Queue counts on the operations home; each item resolvable in one click |
| FR-ADM-06 | Manual cluster merge and split | P1 v1.1 | Applies to future alerts only |
| FR-ADM-07 | Skill taxonomy: skills, aliases, role categories, merge two skills | P0 MVP | Alias changes trigger re-normalization of active jobs and profiles |
| FR-ADM-08 | Users: search, plan and subscription history, extend trial, resend verification, disable account | P0 MVP | CV contents never shown in this view |
| FR-ADM-09 | Read-only "view as user" with a mandatory reason | P1 v1.1 | Session is read-only, time-limited to 15 minutes and audited; CV contents stay hidden |
| FR-ADM-10 | Delivery: queue depth per channel, DLQ browse and replay (single or bulk), success rate per channel | P0 MVP | Replayed messages keep their idempotency keys, so no user gets a duplicate |
| FR-ADM-11 | Matching configuration and score debugger (FR-MATCH-10, FR-MATCH-11) | P1 v1.1 | Versioned changes with rollback |
| FR-ADM-12 | Billing: subscriptions, payments, raw webhook log, promo codes, refunds | P0 MVP | Webhook payloads viewable with secrets masked |
| FR-ADM-13 | Plans, quotas and kill switches (per channel, per source, AI enrichment on or off) | P0 MVP | A kill switch takes effect within 1 minute |
| FR-ADM-14 | Append-only audit log of every admin action | P0 MVP | Filter by actor, action and target; CSV export; no edit or delete path exists |
| FR-ADM-15 | Business dashboards: sign-ups, activation, trial conversion, MRR, churn, relevance | P1 v1.1 | Refreshed at least hourly |

## FR-ANL: Analytics and event tracking

Product analytics answer one question: does a faster, better match lead to clicks and payments? Money metrics come from the billing tables, not from analytics events.

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---|---|
| FR-ANL-01 | Product analytics in PostHog (EU cloud or self-hosted): browser events from `site` and `web`, server events from `api` and `notifier` | P0 MVP | Events arrive within 1 minute; server events carry the same pseudonymous user ID as browser events |
| FR-ANL-02 | Core event taxonomy: `cta_clicked`, `signup_completed`, `onboarding_step_completed`, `cv_parsed`, `alert_profile_saved`, `match_created`, `alert_sent`, `alert_opened`, `alert_clicked`, `feedback_given`, `upgrade_viewed`, `checkout_started`, `payment_succeeded`, `subscription_canceled` | P0 MVP | Each event has a documented schema in the repository; CI rejects events not in the schema |
| FR-ANL-03 | Consent-aware tracking | P0 MVP | No analytics cookies before consent where consent is required; no email, phone or CV text in any event |
| FR-ANL-04 | Activation funnel: visit, sign-up, onboarding complete, first alert, first click, payment | P0 MVP | Funnel dashboard filterable by UTM source and plan |
| FR-ANL-05 | Weekly retention cohorts | P1 v1.1 | Cohorts by sign-up week and by first channel connected |
| FR-ANL-06 | Business metrics (MRR, churn, trial conversion) computed from billing tables | P0 MVP | Numbers match the Xendit settlement report within 1% each month |
| FR-ANL-07 | Alert quality metrics: click-through per channel, relevance rate, latency distribution per source | P0 MVP | Shown in admin and alerting when relevance drops below 60% for a week |
| FR-ANL-08 | A/B experiments through feature flags | P1 v1.1 | Experiment assignment logged on every exposure; results readable per variant |

## FR-PRIV: Privacy and data rights

CVs are personal data, so Project Alert follows Indonesia's Personal Data Protection Law (UU PDP, Law No. 27 of 2022): explicit consent, clear purposes, self-service rights and a tested breach process. Final wording is reviewed by a lawyer before launch.

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---|---|
| FR-PRIV-01 | Consent records per purpose (CV processing, marketing email, analytics) with policy version and timestamp; consent can be withdrawn | P0 MVP | Withdrawal takes effect within 1 minute and is logged |
| FR-PRIV-02 | Privacy notice naming the data collected, purposes, retention periods, subprocessors (AI, email, messaging, payments, hosting) and cross-border transfers | P0 MVP | Linked from sign-up, the CV upload step and the footer |
| FR-PRIV-03 | Self-service data export (profile, CV text, preferences, matches, deliveries, billing records) as JSON | P0 MVP | Export ready within 1 hour; download link valid 24 hours |
| FR-PRIV-04 | Correction: the user edits profile fields or re-parses the CV | P0 MVP | Changes reflected in matching within 1 minute |
| FR-PRIV-05 | Deletion: account deactivated at once, personal data hard-deleted within 30 days, backups expire within 35 days; billing records kept as tax law requires, detached from the profile | P0 MVP | Deletion job verified by an automated test that searches every table for the user ID |
| FR-PRIV-06 | CV retention: CV files and text deleted after 12 months of inactivity, with a warning email 30 days before | P0 MVP | Nightly purge job; count of purged CVs reported to admins |
| FR-PRIV-07 | Breach response runbook: notify affected users and the authority within 3 × 24 hours of discovery, as the PDP Law requires | P0 MVP | Runbook rehearsed once before launch and yearly after |
| FR-PRIV-08 | Record of processing activities and a data processing agreement with every subprocessor; assessment of whether a data protection officer is required | P0 MVP | Documents stored and reviewed every 12 months |
| FR-PRIV-09 | Personal data redacted from logs and traces (email, phone, chat IDs, CV text, tokens) | P0 MVP | Automated log-scan test finds no unredacted email or phone pattern in staging logs |

## Non-functional requirements

The headline targets: instant alerts within 2 minutes of a job being stored, 99.5% monthly availability, no message loss on a single node failure, and personal data handled under the PDP Law.

| ID | Area | Requirement and measure |
|---|---|---|
| NFR-01 | Web performance | Site LCP ≤ 2.5 s on 4G; app interactive ≤ 3 s on a mid-range Android phone; API reads ≤ 300 ms p95, writes ≤ 800 ms p95 |
| NFR-02 | Alert latency | Job stored to instant alert sent ≤ 2 minutes p95 |
| NFR-03 | Freshness | P1 sources crawled every ≤ 15 minutes; publish-to-store lag p50 ≤ 15 minutes |
| NFR-04 | Capacity (MVP assumption) | 10,000 users, up to 300 sources, 20,000 new jobs per day, 500,000 deliveries per day; scales 10× by adding worker replicas, without redesign |
| NFR-05 | Throughput | Each scraper replica sustains 50 concurrent fetches within domain limits; each ingest replica handles ≥ 200 raw items per second |
| NFR-06 | Availability and recovery | API and delivery 99.5% per month; a failing source never affects others; RPO ≤ 5 minutes, RTO ≤ 1 hour |
| NFR-07 | Message durability | RabbitMQ quorum queues, publisher confirms and manual acks; no message lost when one broker node fails |
| NFR-08 | Idempotency | Every consumer is idempotent; replaying any queue produces no duplicate rows, alerts or charges |
| NFR-09 | Security | OWASP ASVS level 2 as the target; TLS 1.2+; encryption at rest for database, cache snapshots and object storage; secrets in a secret manager; least-privilege service accounts; `cargo audit`, `pnpm audit`, Renovate and container image scanning in CI |
| NFR-10 | Authorization | Every endpoint declares its permission; deny by default; admin actions audited |
| NFR-11 | Rate limiting | Per IP and per user on the API (Redis sliding window); 429 with `Retry-After` |
| NFR-12 | Data residency | Primary data stored in a Southeast Asian region (Singapore or Jakarta); cross-border transfers to subprocessors disclosed (FR-PRIV-02) |
| NFR-13 | Observability | OpenTelemetry traces across TypeScript and Rust, with trace context carried in AMQP headers from scrape run to delivery; Prometheus metrics; structured JSON logs (pino, `tracing`) with redaction; SLO-based alerts |
| NFR-14 | Version and health | Every service serves `GET /health` with version, commit and dependency status, following the engineering standard |
| NFR-15 | Cost control | AI cost per job and per CV recorded; daily AI budget with an automatic kill switch to dictionary-only enrichment; monthly infrastructure cost dashboard |
| NFR-16 | Accessibility | WCAG 2.1 AA for site and app |
| NFR-17 | Internationalization | Bahasa Indonesia and English; times stored in UTC and shown in the user's timezone; IDR formatting |
| NFR-18 | Maintainability | TypeScript follows the standard (strict mode, Biome, ts-conventions, typed errors, architecture rules); Rust passes `clippy -D warnings` and `rustfmt`, with no `unsafe` in project code |
| NFR-19 | Testing | Unit tests; adapter contract tests; integration tests with Testcontainers (PostgreSQL, Redis, RabbitMQ); Playwright end-to-end for onboarding and checkout; k6 load test for a 20,000-user fan-out; ≥ 80% coverage on matching and routing |
| NFR-20 | Backup | Point-in-time recovery for 7 days, daily snapshots kept 30 days, restore drill every month |
| NFR-21 | Local development | The whole stack runs with Docker Compose (PostgreSQL, Redis, RabbitMQ, RustFS, Mailpit), as in the engineering standard |
