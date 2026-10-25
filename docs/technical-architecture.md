# Project Alert: Technical Architecture

Last updated: 2026-10-18 · Living version: [Project Alert PRD on Claude](https://claude.ai/code/artifact/d3858539-e342-49b2-8c6b-c0e90504713d)

Companion documents: [PRD](PRD.md) · [Functional Requirements](functional-requirements.md)

As built: the MVP in this repository takes a smaller shape (TypeScript collection engine, API plus worker, email alerts, development billing). [as-built-architecture.md](as-built-architecture.md) records what exists and why it differs from this target design.

## 1. Technology stack at a glance

Project Alert uses the owner's engineering standard for everything in TypeScript (moon, pnpm, Hono, oRPC, Effect, Drizzle, better-auth, RabbitMQ, Redis) and adds Rust for the scheduler, scraper and ingestion, the high-concurrency, I/O-heavy half of the system.

| Layer | Choice | Why |
|---|---|---|
| Monorepo and tooling | moon + pnpm workspaces (TypeScript), Cargo workspace (Rust), Biome, lefthook, GitHub Actions | Same toolchain as the engineering standard; moon drives both languages |
| Marketing site | Next.js 16 (App Router, static generation) on Cloudflare Workers through OpenNext | Search and AI discovery need server-rendered HTML; the setup is already proven on weaveward.com |
| Web app (dashboard and admin) | React 19 SPA: TanStack Router, Query and Form, Tailwind CSS v4, shared `@app/components` | The standard's SPA; the dashboard needs no SEO and ships as static files on a CDN |
| API | Node.js 24, Hono + oRPC (typed contract, OpenAPI) + Effect v4, zod | The standard's API stack; one typed contract shared with the SPA |
| Auth | better-auth: Google OAuth, email OTP, TOTP 2FA, server sessions | Already in the standard; covers FR-AUTH without a hosted identity vendor |
| Schema and migrations | Drizzle ORM + drizzle-kit (`@app/migrations`) owns the schema; Rust uses `sqlx` against the same tables | One migration owner; Rust still gets checked SQL |
| Database | PostgreSQL 17 with pgvector, pg_trgm and native partitioning | Relational data, vector search and full-text search in one database |
| Message broker | RabbitMQ 4 with quorum queues and dead-letter exchanges; `amqplib` (`@app/queue`) in TypeScript, `lapin` in Rust | Durable work queues with acks, routing and retries across both languages |
| Cache, locks, limits | Redis 7 (`ioredis` in TypeScript, `fred` in Rust) | Leader election, run locks, GCRA rate limits, counters, entitlement cache, pub/sub for live updates |
| Scheduler | Rust `scheduler` service: Redis leader election plus a cron task table in PostgreSQL | Sub-minute scrape ticks and per-user digest slots that plain cron cannot express; controllable from admin |
| Scraper and ingestion | Rust: tokio, reqwest, scraper, feed-rs, governor, chromiumoxide (v1.1) | High concurrency per CPU, small memory footprint, strongly typed parsers |
| Headless rendering (v1.1) | `chrome-headless-shell` pool driven over CDP | Only for permitted JavaScript-heavy sources |
| Object storage | S3-compatible: RustFS locally, Cloudflare R2 in production | Same API in every environment; no egress fees |
| AI | Claude API through `@anthropic-ai/sdk`: Claude Opus 5.5 with structured outputs; Message Batches API for bulk work | Native PDF input means CVs need no OCR step; structured outputs return schema-valid JSON |
| Embeddings | Voyage AI (or another provider behind an interface), stored in pgvector | Claude has no embedding model; the interface keeps the provider swappable |
| Payments | Xendit (hosted invoices for QRIS, virtual accounts, e-wallets and cards; recurring for cards and e-wallets) | Widest Indonesian method coverage in one integration; Midtrans is the fallback |
| Email | Amazon SES over SMTP through `@app/mail` (nodemailer), React Email templates; Mailpit locally | Low cost at alert volume |
| Messaging | Telegram Bot API (grammY); WhatsApp Cloud API and Web Push with VAPID in v1.1 | Telegram is free and instant; WhatsApp is paid per message |
| Realtime | `realtime` service (Node.js) streaming Server-Sent Events, fed by Redis pub/sub | One-way updates need no WebSocket layer and pass cleanly through proxies |
| Internal RPC | gRPC (`@app/grpc`, `tonic` in Rust) | Synchronous admin calls such as adapter dry runs, where a queue is the wrong fit |
| Observability | OpenTelemetry (`@app/tracing`; `tracing` + OTLP in Rust), Prometheus (`prom-client`), pino logs, Grafana (Tempo, Loki, Prometheus), Sentry for front-end errors | One trace from scrape run to delivered alert |
| Product analytics | PostHog | Funnels, retention and feature flags in one tool |
| Bot protection | Cloudflare Turnstile | Free challenge on sign-up and OTP requests |
| Hosting | Containers on AWS in Singapore (ap-southeast-1) or Jakarta (ap-southeast-3): ECS Fargate, RDS PostgreSQL, Amazon MQ for RabbitMQ, ElastiCache; Cloudflare in front | Managed data services keep operations small; a lean VPS option is in section 11 |

**Choices considered and rejected**

- Cloudflare Workers for the backend (draft 1): long-running consumers, RabbitMQ connections and Rust workers need containers, and Workers' CPU limits already caused Error 1102 on weaveward.com
- Kafka: built for event streaming and replay at much larger scale; RabbitMQ's work-queue semantics fit this load with less operations
- BullMQ on Redis: TypeScript only, while Rust services must produce and consume the same queues
- A separate vector database: pgvector covers this scale and keeps matching inside one transactional store

## 2. System architecture

Two planes share one backbone: Rust services ingest jobs, TypeScript services turn them into matches and alerts, and the two communicate only through RabbitMQ and the shared stores.

```mermaid
flowchart TB
    SRC["<b>Job sources</b><br/>APIs, RSS, permitted HTML"]

    subgraph RUST["Ingestion plane: Rust"]
        direction LR
        SCH["<b>scheduler</b><br/>15 s scrape tick<br/>cron task catalog<br/>Redis leader lock"]
        SCR["<b>scraper</b><br/>adapters per source<br/>robots.txt, rate limits<br/>raw snapshots to R2"]
        ING["<b>ingest</b><br/>normalize, dedup<br/>SimHash clusters<br/>outbox: job.enrich"]
    end

    subgraph BACKBONE["Shared backbone: queues and stores used by both planes"]
        direction LR
        MQ["<b>RabbitMQ 4</b><br/>scrape.run, jobs.raw, job.enrich,<br/>job.ready, match.created, deliver.*"]
        PG["<b>PostgreSQL 17</b><br/>source of truth: users, jobs,<br/>matches, deliveries, outbox; pgvector"]
        RD["<b>Redis 7</b><br/>locks, domain rate limits, daily caps,<br/>entitlement cache, live pub/sub"]
        R2["<b>Cloudflare R2</b><br/>private CV files and<br/>14-day raw page snapshots"]
    end

    subgraph TS["Product plane: TypeScript on Node.js 24"]
        direction LR
        AI["<b>ai-worker</b><br/>CV parse, enrich<br/>calls Claude API<br/>embeddings"]
        MAT["<b>matcher</b><br/>score profiles<br/>batches of 500<br/>backfill on edit"]
        NOT["<b>notifier</b><br/>route, digests<br/>email, Telegram<br/>WhatsApp, push"]
        API["<b>api</b><br/>Hono, oRPC<br/>auth, billing<br/>Xendit webhooks"]
        RT["<b>realtime</b><br/>SSE to browsers<br/>Redis pub/sub<br/>live alerts"]
    end

    SRC -->|HTTPS fetch within limits| SCR
    RUST <--> BACKBONE
    BACKBONE <--> TS
```

The marketing site (`site`) and the dashboard (`web`) sit at the edge and call `api` and `realtime`. External providers (Claude API, Voyage AI, Xendit, Amazon SES, Telegram, WhatsApp) are reached only by the service named in each box.

## 3. Services and responsibilities

Eleven deployable units, each with one job. Services talk through RabbitMQ for work and through PostgreSQL for state; gRPC is used only for synchronous admin calls.

| Service | Language | Runs as | Consumes | Produces | Scales on |
|---|---|---|---|---|---|
| `site` | TypeScript (Next.js) | Cloudflare Workers | API (plans, sample alerts) | Static HTML pages | CDN |
| `web` | TypeScript (React SPA) | Static files on a CDN | API over oRPC, SSE from `realtime` | Dashboard and admin UI | CDN |
| `api` | TypeScript (Hono, oRPC, Effect) | Container: HTTP process (≥ 2 replicas) plus a worker process from the same image for billing and housekeeping tasks | HTTP; Xendit, SES and Telegram webhooks | Database writes; outbox events `cv.parse`, `profile.changed`, `subscription.changed` | CPU |
| `ai-worker` | TypeScript | Container | `cv.parse`, `job.enrich` | Profile drafts, job enrichment, embeddings; `job.ready` | Queue depth |
| `matcher` | TypeScript | Container | `job.ready`, `profile.changed` | `matches` rows; `match.created` batches | Queue depth |
| `notifier` | TypeScript | Container with router, digest builder and one worker pool per channel | `match.created`, `digest.dispatch`, `deliver.*` | Provider calls, `deliveries` rows, Redis pub/sub messages | Per-channel queue depth |
| `realtime` | TypeScript (Node.js) | Container | Redis pub/sub `user:{id}` | Server-Sent Events streams | Open connections |
| `scheduler` | Rust | Container, 2 replicas (one leader) | `sources` and `scheduled_tasks` tables | `scrape.run`, task messages | Not needed (single leader) |
| `scraper` | Rust | Container | `scrape.run` | `jobs.raw`, snapshots in R2, `scrape_runs` rows | Queue depth within domain limits |
| `ingest` | Rust | Container | `jobs.raw` | `jobs` and `job_clusters` rows; `job.enrich` | Queue depth |
| `renderer` (v1.1) | Chromium | Container pool | CDP sessions from `scraper` | Rendered HTML | Concurrent sessions |

**The path of one job, end to end**

1. `scheduler` publishes `scrape.run` for a due source
2. `scraper` runs the adapter and publishes each item to `jobs.raw`
3. `ingest` normalizes, deduplicates and stores the job, then emits `job.enrich` through its outbox
4. `ai-worker` adds skills, seniority, embedding and scam score, then emits `job.ready`
5. `matcher` scores the job against alert profiles and emits `match.created` in batches of 500 users
6. `notifier` routes each match, sends instant alerts per channel or buffers them for digests, and publishes to Redis so `realtime` can push the alert to open dashboards

## 4. Scraper service in Rust

One Cargo workspace builds three binaries (`scheduler`, `scraper`, `ingest`) from shared crates. Adapters are Rust structs behind one trait, or YAML selector configs for simple HTML sources, and every adapter fetches only through a client that already enforces robots.txt, rate limits and snapshots.

### Workspace layout

```text
rust/
  crates/
    pa-core/        domain types: Source, RawJobItem, RunStatus, typed errors
    pa-fetch/       HTTP client, robots.txt, domain rate limiter, conditional requests, snapshot capture
    pa-adapters/    one module per coded source + the declarative selector engine
    pa-messaging/   lapin wrapper: message envelope, publisher confirms, retry queues
    pa-store/       sqlx queries, object storage client
    pa-telemetry/   tracing, OpenTelemetry export, Prometheus metrics
  bins/
    scheduler/
    scraper/
    ingest/
```

### Crates

| Concern | Crate | Use |
|---|---|---|
| Async runtime | `tokio` | Multi-threaded runtime; a semaphore per worker caps concurrent runs |
| HTTP | `reqwest` (rustls, gzip, brotli) | Pooled connections per host, 20 s timeout |
| HTML | `scraper` | CSS selectors over html5ever for list and detail pages |
| Feeds | `feed-rs` | RSS, Atom and JSON Feed |
| JSON | `serde`, `serde_json` | Typed API responses |
| robots.txt | `texting_robots` | Parsed rules cached in Redis for 24 hours |
| Rate limiting | `governor` in process, plus a Redis GCRA script across workers | Per-domain limits that hold with any number of replicas |
| Headless (v1.1) | `chromiumoxide` | CDP client to the `renderer` pool |
| RabbitMQ | `lapin` | Publisher confirms, manual acks, prefetch |
| Redis | `fred` | Locks, rate limits, seen sets, ETag cache |
| PostgreSQL | `sqlx` in offline mode (`cargo sqlx prepare` in CI) | Sources, runs, jobs, clusters, outbox |
| Object storage | `object_store` (S3 API) | Snapshots in R2 or RustFS |
| Text | `ammonia`, `whatlang`, `url`, `aho-corasick` | Sanitizing, language detection, URL canonicalization, dictionary skill extraction |
| Dedup | 64-bit SimHash in `pa-core` | Cross-source clustering in `ingest` |
| gRPC | `tonic`, `prost` | Adapter dry runs called from the admin API |
| Errors | `thiserror` (libraries), `anyhow` (binaries) | Typed errors inside, context at the edges |
| Telemetry | `tracing`, `tracing-opentelemetry`, `opentelemetry-otlp`, `metrics-exporter-prometheus` | One trace per run, carried into AMQP headers |
| Tests | `insta`, `wiremock`, `testcontainers` | Fixture snapshot tests, mock HTTP, real RabbitMQ, Redis and PostgreSQL |

### Adapter contract

```rust
#[async_trait::async_trait]
pub trait SourceAdapter: Send + Sync {
    fn id(&self) -> &'static str;
    fn version(&self) -> u32;
    async fn list(&self, ctx: &FetchCtx, cursor: PageCursor) -> Result<ListPage, AdapterError>;
    async fn detail(&self, ctx: &FetchCtx, item: &ListItem) -> Result<RawJobItem, AdapterError>;
}
```

`FetchCtx` holds the only HTTP client an adapter may use, already wrapped with the robots.txt check, the domain limiter, conditional headers and snapshot capture, so no adapter can skip a compliance rule. `ListPage` returns items and an optional next cursor; each `ListItem` carries the external ID and a cheap hash used for the seen check.

### Declarative selector adapter

```yaml
id: example-board
version: 3
type: html
list:
  url: https://example.com/jobs?page={page}
  item: "article.job-card"
  max_pages: 5
  fields:
    external_id: { selector: "a.title", attr: "href", regex: "/jobs/(\\d+)" }
    title: { selector: "a.title", text: true }
    posted_at: { selector: "time", attr: "datetime" }
detail:
  url_from: external_id
  fields:
    description_html: { selector: "div.description", html: true }
    budget_text: { selector: ".budget", text: true }
```

### Concurrency and isolation

- Each scraper replica runs 8 run slots by default, and each run makes at most 4 concurrent requests, always within the domain limit
- A slow or hostile source cannot starve others: 120-second budget per run and a 5 MB cap per response
- An adapter panic is caught at the run boundary, recorded as `failed`, and never takes the worker down
- Pages are parsed and dropped one at a time; snapshots stream to object storage instead of sitting in memory

### Headless rendering (v1.1)

- `renderer` runs `chrome-headless-shell`; the scraper borrows a session over CDP
- Images, fonts and media are blocked; each run gets a fresh browser context and a 30-second page budget
- Only sources whose compliance record allows rendering can use it

## 5. Scheduler design

The scheduler owns time and nothing else: it decides when a source is due or a task should fire, publishes a message, and lets workers do the work. Two replicas run and one holds leadership through Redis.

### Leader election

- The leader holds `sched:leader` (`SET NX PX 30000` with its instance ID) and renews it every 10 seconds through a compare-and-renew Lua script
- When a renewal fails, the instance stops publishing at once; the standby takes the key within 30 seconds
- Duplicate publishing during a handover is harmless because every task slot and source run is guarded by its own Redis key

### Scrape loop (every 15 seconds)

```sql
SELECT id, interval_min, priority, config
FROM sources
WHERE enabled AND NOT paused AND next_run_at <= now()
ORDER BY priority, next_run_at
LIMIT 200
FOR UPDATE SKIP LOCKED;
```

For each due source the leader takes `lock:source:{id}` (skipping the source if a run still holds it), publishes `scrape.run` with the source's priority, and sets `next_run_at` to now + interval ± 10% jitter (doubled per consecutive failure, capped at 6 hours).

### Task catalog

| Task | Schedule | Work published | Consumer |
|---|---|---|---|
| `digest.dispatch` | Every minute | One message per timezone whose local time matches a digest slot | `notifier` |
| `trial.expire` | Every 5 minutes | Trials past `trial_ends_at` | `api` worker process |
| `renewal.remind` | Hourly | Subscriptions ending in 7, 3 or 1 days | `api` worker process |
| `job.expire` | Hourly | Jobs past TTL or missing from 2 full crawls | `ingest` |
| `fx.refresh` | Daily 00:10 UTC | Fetch and store FX rates | `ingest` |
| `snapshot.cleanup` | Daily | Verify the 14-day lifecycle rule ran | `scraper` |
| `cv.retention` | Daily | CVs of users inactive for 12 months (with 30-day warning) | `api` worker process |
| `billing.reconcile` | Daily | Compare local payments with Xendit | `api` worker process |
| `partition.maintain` | Daily | Create next month's partitions for `deliveries` and `scrape_runs` | `api` worker process |
| `source.rereview` | Weekly | Sources due for a compliance re-review | `api` worker process |

### Rules

- Tasks live in `scheduled_tasks` (name, cron, enabled, last slot, last status, last duration) and admins edit them without a deploy
- Each slot fires once: the leader takes `task:{name}:{slot}` with `SET NX` before publishing
- After downtime a task fires once for the latest missed slot, never once per missed slot
- Digest times are stored in local time; each minute the scheduler resolves which timezones are at a digest slot, and `notifier` loads users by (timezone, digest time) through an index

## 6. Messaging with RabbitMQ

RabbitMQ carries all asynchronous work. Every queue is a replicated quorum queue with a dead-letter path, every consumer acks only after its side effects commit, and every message has a stable ID so consumers can deduplicate.

### Exchanges and queues

| Exchange (type) | Routing key | Queue | Producer to consumer |
|---|---|---|---|
| `pa.scrape` (direct) | `scrape.run.high`, `scrape.run.normal` | `scraper.run.high`, `scraper.run.normal` | `scheduler` to `scraper` (P1 sources on high) |
| `pa.jobs` (topic) | `jobs.raw` | `ingest.jobs-raw` | `scraper` to `ingest` |
| `pa.jobs` | `job.enrich` | `ai.job-enrich` | `ingest` (outbox) to `ai-worker` |
| `pa.jobs` | `job.ready` | `matcher.job-ready` | `ai-worker` (outbox) to `matcher` |
| `pa.jobs` | `job.updated`, `job.closed` | `notifier.job-changes` | `ingest` to `notifier` (cancels unsent alerts) |
| `pa.profiles` (topic) | `cv.parse` | `ai.cv-parse` | `api` to `ai-worker` |
| `pa.profiles` | `profile.changed` | `matcher.profile-changed` | `api` to `matcher` |
| `pa.match` (direct) | `match.created` | `notifier.route` | `matcher` to `notifier` router |
| `pa.deliver` (direct) | `instant.<channel>`, `digest.<channel>` | `deliver.instant.<channel>`, `deliver.digest.<channel>` | `notifier` router and digest builder to channel pools |
| `pa.billing` (topic) | `subscription.changed` | `notifier.entitlements`, `matcher.entitlements` | `api` to cache invalidation |
| `pa.tasks` (topic) | `task.<name>` | One queue per consumer, such as `notifier.digest-dispatch` | `scheduler` to task consumers |
| `pa.retry`, `pa.dlx` | Original key | `<queue>.retry.1m`, `.retry.5m`, `.retry.15m`, `<queue>.dlq` | Broker retry and dead-letter path |

Instant and digest traffic use separate queues with separate worker pools, so digests never delay instant alerts (FR-RTE-06).

### Message envelope

```json
{
  "id": "0192f6c4-8e1a-7c3b-9a55-5d2f8e0b1a77",
  "type": "job.ready",
  "version": 1,
  "occurred_at": "2026-10-18T09:12:44Z",
  "correlation_id": "run_7f3a",
  "payload": { "job_id": "j_81c2", "cluster_id": "c_19ad" }
}
```

`id` is a UUIDv7 used for deduplication; W3C `traceparent` travels as an AMQP header. Event schemas are JSON Schema files in `contracts/events/`, generated into zod (TypeScript) and serde (Rust) types; CI allows only additive changes within a version.

### Delivery guarantees

- Publisher confirms on every publish; an unconfirmed publish is retried
- Transactional outbox: a service that writes PostgreSQL and emits an event inserts the event into `outbox` in the same transaction; a relay loop (`FOR UPDATE SKIP LOCKED`, batches of 100) publishes and marks rows sent
- Consumers ack after commit and stay idempotent through natural unique keys or a `processed_messages(consumer, message_id)` table kept 7 days
- A transient failure republishes to `<queue>.retry.<delay>`, whose TTL dead-letters the message back to the work queue; after the last retry it lands in `<queue>.dlq`, which admins can replay (FR-ADM-10)
- Quorum queues with 3 replicas and a delivery limit of 10, so a poison message ends in the DLQ instead of looping
- Prefetch matches concurrency: scraper 8, ingest 100, matcher 20, email workers 50, Telegram workers 30

## 7. Redis usage

Redis holds short-lived coordination state: locks, limits, counters, caches and live fan-out. It is never the source of truth, so losing any key costs at most a cache reload or a duplicate attempt that idempotency already absorbs.

| Key pattern | Type | TTL | Owner | Purpose |
|---|---|---|---|---|
| `sched:leader` | String | 30 s | `scheduler` | Leader election |
| `lock:source:{source_id}` | String | 2 × p95 run, min 2 min | `scheduler`, `scraper` | No overlapping runs per source |
| `task:{name}:{slot}` | String | 2 slots | `scheduler` | Each task slot fires once |
| `rl:domain:{host}` | GCRA state via Lua | Automatic | `scraper` | Per-domain rate limit across all workers |
| `robots:{host}` | String (serialized rules) | 24 h | `scraper` | robots.txt cache |
| `etag:{url_hash}` | Hash (`etag`, `last_modified`) | 7 days | `scraper` | Conditional requests |
| `seen:{source_id}` | Set of external IDs | 30 days | `scraper` | Stop incremental crawls at known items |
| `ent:{user_id}` | JSON string | 60 s | `api`, `matcher`, `notifier` | Entitlement cache, deleted on `subscription.changed` |
| `dlv:{hash}` | String | 7 days | `notifier` | Delivery idempotency fast path (user, cluster, channel) |
| `cap:{user_id}:{local_date}` | Counter | 48 h | `notifier` | Daily instant-alert cap |
| `burst:{user_id}:{channel}` | List | 30 s | `notifier` | Merge bursts into one "N new matches" message |
| `user:{user_id}` | Pub/sub channel | None | `notifier` to `realtime` | Live in-app updates |
| `rl:api:ip:{ip}`, `rl:api:user:{id}` | Sorted set (sliding window) | 1 min | `api` | API rate limiting |
| `otp:{email}` | Counter | 15 min | `api` | OTP attempt throttling |
| `tg:link:{token}` | String (user ID) | 15 min | `api` | Single-use Telegram deep-link tokens |
| `sess:{id}` | Hash | Session lifetime | `api` (better-auth secondary storage) | Session cache in front of PostgreSQL |

**Operations**

- One primary with a replica (Multi-AZ in production), AOF persistence every second
- `maxmemory-policy noeviction`, because silently evicting a lock or a counter is worse than a write error; memory use alerts at 70%
- Key prefixes are fixed constants in code (`@app/cache` in TypeScript, `pa-core` in Rust), never built ad hoc

## 8. PostgreSQL data model

One PostgreSQL 17 database holds all state. Unique constraints on `jobs`, `matches`, `deliveries`, `payments` and `webhook_events` are the last line of defence against duplicate jobs, alerts and charges, whatever the queues do.

**Conventions**

- IDs are UUIDv7 generated in the application (time-ordered and index-friendly)
- Extensions: `vector` (pgvector), `pg_trgm`; embedding columns use the dimension of the chosen embedding model (1024 assumed below)
- CV text and channel addresses (emails, chat IDs, phone numbers) are encrypted in the application with envelope encryption (KMS data keys)
- `scrape_runs` and `deliveries` are partitioned by month; old partitions are detached and archived
- Drizzle owns migrations; Rust reads the same schema through `sqlx` offline query metadata checked in CI

| Table | Domain | Key columns | Constraints and indexes |
|---|---|---|---|
| better-auth tables (user, session, account, verification, two-factor) | Accounts | `user` extended with locale, timezone, role, status, first-touch UTM | Email unique |
| `consents` | Accounts | user_id, purpose, policy_version, granted_at, withdrawn_at | Index (user_id, purpose) |
| `cv_documents` | Profile | id, user_id, storage_key, mime, size, sha256, extracted_text (encrypted), parsed_json, parser_model, status, is_active | Partial unique (user_id) where is_active |
| `profiles` | Profile | user_id, headline, seniority, years_experience, languages, country, embedding vector(1024) | HNSW on embedding |
| `profile_skills` | Profile | profile_id, skill_id, weight (core or supporting), years | PK (profile_id, skill_id); index skill_id |
| `alert_profiles` | Profile | id, user_id, name, role_ids, required_skill_ids, skill_ids, include_keywords, exclude_keywords, job_types, work_modes, countries, languages, min_budget_idr, threshold, frequency, timezone, digest_local_time, quiet_hours, channel_ids, paused_until | GIN on skill_ids; index (timezone, digest_local_time) |
| `skills`, `skill_aliases`, `role_categories` | Taxonomy | id, name, category, parent_id; alias, skill_id | Lower-case alias unique |
| `sources` | Scraper | id, name, access_type, base_url, adapter, adapter_version, interval_min, priority, rate_limit, concurrency, compliance_status, enabled, paused, next_run_at, consecutive_failures, secret_ref | Index (enabled, paused, next_run_at) |
| `source_reviews` | Scraper | source_id, status, tos_url, robots_snapshot_key, notes, reviewer_id, reviewed_at | Index (source_id, reviewed_at desc) |
| `scrape_runs` | Scraper | id, source_id, status, started_at, finished_at, http_stats, items_found, items_new, items_failed, bytes | Partitioned by month |
| `jobs` | Jobs | id, source_id, external_id, canonical_url, title, description, client_name, job_type, work_mode, country, language, budget_type, budget_min, budget_max, currency, budget_idr_min, budget_idr_max, fx_rate, posted_at, first_seen_at, last_seen_at, status, cluster_id, skill_ids, scam_score, quality_flags, content_hash, embedding vector(1024), search_tsv | Unique (source_id, external_id); index (status, posted_at desc); GIN on skill_ids and search_tsv; HNSW on embedding |
| `job_clusters` | Jobs | id, canonical_job_id, simhash, band_1 to band_4 | One index per 16-bit band: two SimHashes within Hamming distance 3 always share a band, so candidate lookup is 4 index probes |
| `job_skills` | Jobs | job_id, skill_id, required, origin (dictionary or LLM) | PK (job_id, skill_id) |
| `fx_rates` | Jobs | date, currency, rate_to_idr | PK (date, currency) |
| `matches` | Matching | id, alert_profile_id, user_id, cluster_id, job_id, score, score_parts, weights_version, reasons, route, matched_at, visible_at | Unique (alert_profile_id, cluster_id); index (user_id, visible_at desc) |
| `feedback` | Matching | user_id, match_id, kind, reason, created_at | Index (match_id) |
| `matching_config` | Matching | version, weights, thresholds, created_by, active | Exactly one active row |
| `channels` | Delivery | id, user_id, type, address (encrypted), address_hash, verified_at, opt_in_at, status | Unique (user_id, type, address_hash) |
| `deliveries` | Delivery | id, match_id, user_id, channel_id, kind (instant or digest), status, idempotency_key, provider_message_id, attempts, sent_at, error | Unique idempotency_key; partitioned by month |
| `digest_buffer` | Delivery | user_id, match_id, release_at | Index (release_at) |
| `notifications` | Delivery | id, user_id, match_id, title, body, read_at, created_at | Index (user_id, created_at desc); kept 90 days |
| `saved_jobs` | Dashboard | user_id, cluster_id, status, note | PK (user_id, cluster_id) |
| `plans` | Billing | id, code, name, price_idr, period_months, entitlements, active | Code unique |
| `subscriptions` | Billing | id, user_id, plan_id, status, trial_ends_at, current_period_end, provider, provider_ref, cancel_at | One non-free subscription per user |
| `subscription_events` | Billing | subscription_id, from_status, to_status, cause, created_at | Append-only |
| `payments` | Billing | id, subscription_id, amount_idr, method, status, provider_invoice_id, paid_at | Unique provider_invoice_id |
| `webhook_events` | Billing | id, provider, event_id, payload, received_at, processed_at | Unique (provider, event_id) |
| `promo_codes`, `referrals` | Billing | code, kind, value, expires_at, max_redemptions; referrer_id, referred_id, rewarded_at | Code unique; one reward per referred user |
| `scheduled_tasks` | Platform | name, cron, enabled, last_slot, last_status, last_duration_ms | PK name |
| `outbox` | Platform | id, exchange, routing_key, payload, created_at, sent_at | Partial index where sent_at is null |
| `processed_messages` | Platform | consumer, message_id, processed_at | PK (consumer, message_id); purged after 7 days |
| `audit_logs` | Admin | id, actor_id, action, target_type, target_id, metadata, created_at | Append-only: UPDATE and DELETE revoked from the app role |

## 9. Payments with Xendit

The MVP uses Xendit hosted invoices: the API creates an invoice, the user pays on Xendit's page with any enabled method, and a webhook activates Pro. Card data never touches Project Alert servers, which keeps PCI scope minimal.

**Checkout flow**

1. The user picks a plan and period; `api` inserts a `payments` row as `pending` and creates a Xendit invoice with `external_id` = payment ID, the IDR amount, payer email, success and failure redirect URLs, and a 24-hour expiry
2. The user is redirected to the invoice page and pays by QRIS, virtual account, e-wallet or card
3. Xendit calls `POST /webhooks/xendit/invoice`; the API compares the `x-callback-token` header with the stored token in constant time, stores the raw event in `webhook_events` (unique per event) and returns 200
4. The `api` worker process handles the event in one transaction: payment to `paid`, `current_period_end` = max(now, current end) + period, a `subscription_events` row, and a `subscription.changed` outbox event
5. Consumers delete `ent:{user_id}`, so live alerts resume within a minute, and a receipt email with the PDF invoice goes out
6. The success page polls subscription status for up to 30 seconds, because the webhook can arrive after the redirect

**Reliability rules**

- The webhook endpoint does no business work inline; it verifies, stores and acknowledges within 2 seconds
- `expired` and `failed` invoice events close the pending payment so the user can retry cleanly
- Daily reconciliation pulls invoices updated in the last 48 hours from the Xendit API and reports any mismatch
- Automatic renewal (v1.1) uses Xendit recurring payments for cards and linked e-wallets; QRIS and virtual accounts stay prepaid with reminders

**Provider interface** (Midtrans Snap can sit behind the same interface as a fallback)

```typescript
interface IPaymentProvider {
  readonly createCheckout: (input: TCheckoutInput) => Effect.Effect<TCheckoutSession, EPaymentError>;
  readonly verifyWebhook: (request: TRawWebhook) => Effect.Effect<TProviderEvent, EWebhookError>;
  readonly fetchInvoice: (invoiceId: string) => Effect.Effect<TProviderInvoice, EPaymentError>;
}
```

## 10. AI usage

AI does two jobs: turning CVs into skill profiles and enriching ambiguous job postings. Both are single structured-output calls to the Claude API from `ai-worker`, with no tools attached, and every result is validated against a JSON Schema before it is stored.

| Task | Model and API | Input | Output |
|---|---|---|---|
| CV parsing | Claude Opus 5.5, Messages API, structured outputs (`output_config.format`), effort `low` unless the eval shows misses | PDF as a native document block (scanned pages included); DOCX converted to text first | Profile JSON (FR-CV-04) |
| Job enrichment | Claude Opus 5.5, structured outputs, prompt caching on the fixed system prompt and taxonomy excerpt | Normalized job text, only when dictionary confidence is low (FR-ING-04) | Skills, seniority, job type, scam signals in one call |
| Bulk re-enrichment | Message Batches API (asynchronous, half the standard price) | Jobs in a date range | Same as job enrichment |
| Embeddings | Voyage AI (or another provider behind an interface) | Confirmed profiles and enriched jobs | Vectors stored in pgvector |
| Re-ranking (P2) and proposal drafts (v2) | Decided after evals | Profile and job | Ranked list or draft text |

**Rough monthly cost of job enrichment** (assumptions: 20,000 new jobs a day, 40% need the LLM, about 1,500 job tokens plus a 2,000-token cached prefix and 500 output tokens per call; list prices as cached on 2026-10-06; batching would halve these)

| Model | Daily cost | Monthly cost |
|---|---|---|
| Claude Opus 5.5 ($4 input, $20 output per million tokens) | about $131 | about $3,900 |
| Claude Haiku 5.5 ($0.10 input, $0.50 output per million tokens) | about $5 | about $150 |

This design defaults to Claude Opus 5.5 everywhere. Whether Claude Haiku 5.5 meets the precision target (FR-ING-08) for high-volume job enrichment is an owner decision to make after an eval on labelled jobs; CV parsing volume is small enough that model cost matters little there.

**Cost controls**

- Dictionary extraction first; the LLM sees only low-confidence jobs
- Results cached by description hash, so re-crawls never call the model again
- Stable prompt prefix (system prompt, schema, taxonomy excerpt) placed first for prompt caching; job text last
- Non-urgent bulk work through the Batches API
- Usage recorded per task from each response's `usage` field; daily budget with an automatic switch to dictionary-only enrichment (NFR-15)

**Safety and data handling**

- CV and job text are untrusted input: the system prompt treats them as data, the model has no tools, and output must pass the schema
- Every response checks `stop_reason`; a `refusal` falls back to dictionary-only results, and server-side model fallback (`fallbacks: "default"`) is enabled on interactive requests
- Data retention and training terms for CV content are confirmed in the data processing agreement and disclosed in the privacy notice (FR-PRIV-02)

## 11. Infrastructure, environments and deployment

The recommendation is containers on AWS in Singapore (or Jakarta if data residency requires it) with managed PostgreSQL, RabbitMQ and Redis, and Cloudflare at the edge. A lean VPS setup can carry Phase 0 before the paid launch.

| Environment | Purpose | Setup |
|---|---|---|
| Local | Development | Docker Compose from the standard: PostgreSQL 17 with pgvector, Redis 7, RabbitMQ 4 with the management UI, RustFS, Mailpit; services run through moon and cargo |
| Staging | QA, demos, load tests | Production topology at small size; Xendit sandbox; a separate Telegram test bot |
| Production | Users | Topology below |

**Production topology**

| Component | Choice |
|---|---|
| Edge | Cloudflare DNS, CDN, WAF and Turnstile; `site` on Workers; `web` as static assets |
| Containers | ECS on Fargate, one service per deployable, autoscaling on CPU (`api`, `realtime`) or queue depth (workers) |
| PostgreSQL | Amazon RDS for PostgreSQL 17, Multi-AZ, point-in-time recovery 7 days, pgvector enabled |
| RabbitMQ | Amazon MQ for RabbitMQ or CloudAMQP, 3-node cluster with quorum queues |
| Redis | Amazon ElastiCache (Valkey or Redis OSS), primary and replica |
| Object storage | Cloudflare R2: `cv` bucket (private), `snapshots` bucket (14-day lifecycle rule) |
| Secrets and keys | AWS Secrets Manager and KMS (envelope encryption keys) |
| Observability | OpenTelemetry Collector to Grafana (Prometheus, Loki, Tempo), Sentry for browser errors |
| Infrastructure as code | OpenTofu or Terraform, one state per environment |

**Lean option for Phase 0:** two VPS machines running Docker Compose (as in the standard's staging file) with self-hosted RabbitMQ and Redis and a managed PostgreSQL; move to the managed topology before the paid launch.

**Delivery pipeline**

1. Every pull request runs `moon ci` (Biome, type checks, Vitest, architecture rules), `cargo fmt --check`, `cargo clippy -D warnings`, `cargo test`, the `sqlx` offline check, adapter contract tests and a Playwright smoke test
2. A merge to trunk requires the version bump; CI builds images (Rust with `cargo-chef` layer caching on a distroless base) and tags them with version and commit
3. Migrations run once as a separate task before rollout; they are forward-only and use expand-and-contract for breaking changes
4. Staging deploys automatically and runs smoke tests; production deploys on approval with rolling updates gated on `/health`
5. Rollback redeploys the previous image tag, which works because every migration stays compatible with the previous version

## 12. Observability, security and operations

Every job carries one correlation ID from scrape run to delivered alert, and on-call watches four signals per pipeline stage: throughput, lag, errors and queue depth.

### Metrics and alerts

| Signal | Metric | Alert when |
|---|---|---|
| Source health | Run success rate per source | Below 80% over 6 hours for a P1 source |
| Scheduling | Scheduling lag p95 | Above 2 minutes for 10 minutes |
| Queues | Ready messages and oldest message age per queue | Oldest `deliver.instant.*` message older than 2 minutes; any new DLQ message in 15 minutes |
| Alert latency | Job stored to instant alert sent, p95 | Above 2 minutes for 15 minutes |
| Delivery | Success rate per channel | Below 97% over 30 minutes |
| AI | Cost per hour, error rate, refusal rate | Spend pace above 120% of the daily budget |
| Payments | Webhook failures, reconciliation mismatches | Any |
| Data stores | PostgreSQL CPU, connections, replica lag; Redis memory | CPU above 80% for 15 minutes; Redis memory above 70% |

Alerts go to an ops Telegram group and email; latency and payment alerts page the on-call engineer.

### Logging

- Structured JSON from pino (`@app/logger`) in TypeScript and `tracing` in Rust
- Required fields: timestamp, level, service, version, trace_id, correlation_id, event
- Personal data redacted at the logger (FR-PRIV-09); 30 days searchable, 90 days archived

### Security controls

- Network: services in private subnets; only `api` and `realtime` behind the load balancer; PostgreSQL, Redis and RabbitMQ never public
- Least privilege: one database role per service (the scraper cannot read user tables) and one IAM role per task
- Secrets in Secrets Manager, rotated quarterly; TLS on every connection, including RabbitMQ and Redis
- Application: strict CSP, origin checks on cookie-authenticated writes, zod and serde validation at every boundary
- SSRF guard in the scraper: only http and https, private and link-local IP ranges blocked after DNS resolution, because admins can enter adapter URLs
- Supply chain: Renovate, `cargo audit` and `cargo deny`, `pnpm audit`, pinned base images, image scanning
- External penetration test before the paid launch

### Runbooks

- Source blocked or broken: pause the source, inspect the latest snapshot, fix the adapter or request an official API
- Queue backlog: check consumer health, scale the worker pool, confirm no poison message is cycling
- DLQ growth: group by error, fix the cause, replay from admin
- Payment webhook outage: verify the callback token and endpoint, then run reconciliation
- AI provider outage: flip the kill switch to dictionary-only enrichment; matching continues (FR-ING-11)
- Data breach: follow FR-PRIV-07 and notify within 3 × 24 hours
- Restore: point-in-time restore to a new instance, verify, switch the connection string

## 13. Repository layout and engineering conventions

Project Alert starts from the engineering standard boilerplate and adds the Rust workspace, the event contracts and the extra apps. One monorepo, one CI entry point (`moon ci`), one version number.

```text
project-alert/
  apps/
    site/        Next.js marketing site (OpenNext on Cloudflare Workers)
    web/         React SPA: dashboard and admin console
    api/         Hono + oRPC + Effect; modules: auth, profile, alert, feed, source, billing, admin, privacy
    ai-worker/   CV parsing, job enrichment, embeddings
    matcher/     job-driven and profile-driven matching
    notifier/    router, digest builder, channel workers, Telegram bot webhook handling
    realtime/    Server-Sent Events gateway
    api-e2e/  web-e2e/
  packages/      from the standard (cache, queue, logger, metrics, tracing, migrations, mail,
                 storage, grpc, schemas, messages, permissions, components, contract, version)
                 plus matching (shared scoring) and entitlements
  contracts/
    events/      JSON Schema per event type, generated into zod and serde types
    proto/       gRPC definitions for scraper admin calls
  rust/          Cargo workspace (section 4)
  infra/         OpenTofu modules per environment
  docker-compose.dev.yml
```

**Conventions**

- The engineering standard applies in full: AGENTS.md rules, the ts-conventions skill, message constants, typed errors mapped once at the HTTP boundary, structured redacted logging, a version bump with every change served by `/health`, no em dashes, list items without closing full stops, the pull request and review templates, and no AI attribution in commits
- `apps/api` is organised by module (domain, application, infrastructure, presentation), with edges enforced by `moon run api:arch`
- Rust follows the same principles: modules by domain, `thiserror` errors mapped once at the edge, no `unwrap` outside tests, `clippy::pedantic` on `pa-core`
- moon tasks wrap cargo (`rust:check`, `rust:test`), so `moon ci` covers both languages
- Contracts first: an event schema or protobuf change lands in its own pull request before producers and consumers change
- The scoring function lives in `packages/matching`, so the matcher, backfill and the admin score debugger can never disagree
