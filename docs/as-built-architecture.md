# Project Alert: as-built architecture

`technical-architecture.md` describes the long-term target: a Rust ingestion plane (scheduler, scraper, ingest), eleven deployable services, pgvector embeddings, LLM enrichment and Xendit payments for an Indonesia-first launch. The MVP built in this repository deliberately takes a smaller shape. This document records what exists and why.

## Decisions

| Topic | Target design | As built | Reason |
|---|---|---|---|
| Market | Indonesia first, IDR pricing | International (US, UK, Europe, Canada, Australia, Singapore, remote) with USD placeholder prices | The current product brief is international |
| Ingestion | Rust `scheduler`, `scraper`, `ingest` services talking over RabbitMQ | TypeScript `source` and `opportunity` modules running in the worker process | One language and one image are simpler to run and test at MVP volume; the module boundaries keep a later extraction possible |
| Services | Eleven deployables | API process, worker process, static web and landing | Avoids premature distribution; queues still separate the stages |
| Reference scraper | Not specified | Not reused | The reference scraper is built around proxy rotation and browser fingerprint rotation to avoid detection, which the compliance rules forbid. Only its general ideas (queues, retries, dead letters) carried over, implemented with the standard's own `@app/queue` |
| Enrichment | Dictionary first, then LLM; embeddings for every job | Dictionary extraction only (skills, category, seniority, employment type, location, compensation) | Transparent rules are enough to start; no model cost or data processing agreement needed yet |
| Matching | Weighted score with semantic similarity | Weighted rule score without semantic similarity, hard filters first, reasons stored | Explainable and testable; embeddings can be added as one more component |
| Dedupe | SimHash clusters across sources | Exact key per source, plus a normalized organization and title key across sources within 30 days, linking duplicates to one canonical record | Conservative merging: unrelated postings with generic titles are never merged without an organization |
| Channels | Email, Telegram, in-app, later WhatsApp and push | Email only, behind a channel enum ready for more | Smallest reliable channel first |
| Billing | Xendit hosted invoices | Provider port with a development provider and signed webhook path; disabled in production | No payment credentials are available; nothing may imply a real charge |
| Scheduling | Redis leader election plus a task table | Interval ticks in the worker, each tick behind a Redis lock | Same guarantee (one replica per tick) with less machinery |
| Outbox | Transactional outbox table | Publishes deferred until the surrounding transaction commits, plus sweepers that re-publish from row state | Rows are the source of truth; a lost publish is recovered from `match_status`, `notification.status` and run status |

## Data flow

1. The worker's scheduler tick picks sources whose `next_run_at` has passed, creates a queued `source_run` and publishes `source.collect`
2. The collector checks the run is still queued, resolves the adapter and its credential, and gives it a guarded `fetch`: host allowlist, DNS check against private ranges, robots.txt cached for a day, pacing from the source's rate and crawl delay, timeout, 5 MB cap, retries with exponential backoff and jitter, no retry on 401, 403 or 404
3. The adapter turns responses into normalized drafts; the collector validates them, then `OpportunityIngest.upsertBatch` hashes, deduplicates and stores them in one transaction per chunk
4. Created canonical records are published in batches to `opportunity.match`; matching prefilters profiles in SQL (opportunity type, skill overlap or keywords), keeps users whose plan allows alerts, applies hard filters, scores, and stores matches and notification rows in one transaction
5. Instant notifications are published to `notification.deliver` after that commit; delivery re-checks entitlement, preferences, opportunity availability and the daily cap at send time, then sends and records the attempt. Over-cap, stale or non-instant alerts wait for the user's digest slot
6. The run is closed with counts and status; the source's failure counter, backoff and health follow from it

## Reliability properties

- Each source runs alone: its errors are recorded on its run, back off its schedule and pause it at its threshold; other sources are unaffected
- Every consumer is idempotent: runs start only from `queued`, matches are unique per user and opportunity, notifications are unique per user, opportunity and channel, deliveries claim rows with a conditional update, billing events are unique per provider and event id
- Nothing closes an opportunity because one run missed it: expiry needs a passed deadline or weeks without being seen
- Unknown data is stored as unknown and shown as not specified; nothing is guessed, including currencies

## Security properties

- Entitlements, ownership and permissions are enforced on the server; the router test asserts every procedure's gate
- Outbound requests cannot reach private networks unless an explicit development flag is set, which production refuses
- Descriptions are converted to plain text and never rendered as HTML
- Webhooks are verified with HMAC and a timestamp tolerance before anything is stored; checkout status from a client is never trusted
- Secrets come from the environment only; the admin console reports whether a credential is configured, never its value

## Later steps toward the target design

- Extract collection into its own service if volume requires it; the adapter contract and queues already isolate it
- Add embeddings as a matching component and LLM enrichment for low-confidence records behind a cost cap
- Add Telegram and in-app channels, quiet hours and burst batching
- Add a real payment provider behind the existing port
- Partition `source_run` and notification tables once retention needs it
