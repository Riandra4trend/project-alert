# Project Alert

Project Alert collects jobs and freelance projects from permitted sources, normalizes and deduplicates them, lets anyone with a free account browse them, matches every new opportunity against subscribers' career profiles, and emails the relevant ones before they are missed. Administrators watch source health, collection runs, data quality and alert delivery from the same app.

Core promise: discover relevant jobs and freelance projects from several legitimate sources, matched to your profile, with an alert before the opportunity is gone.

## What works today

| Area | Behavior |
|---|---|
| Accounts | Sign-up with email confirmation, sign-in, password reset, two-factor, sessions (from the engineering standard) |
| Career profile | Headline, summary, skills from a taxonomy plus custom skills, seniority, years, which alerts to receive (jobs, projects or both), must-haves kept apart from ranking preferences |
| Collection | Six live job sources plus two freelance adapters, scheduled by a worker, every request through a guarded fetcher (host allowlist, private network block, robots.txt, pacing, timeouts, retries with backoff and jitter, 5 MB cap) |
| Storage | One opportunity model with job and project detail tables, provenance kept, first seen, last seen and last verified tracked separately, unknown values kept unknown |
| Deduplication | Unique per source and source id; cross-source duplicates (same organization and title within 30 days) linked to one canonical record that alone is matched and alerted |
| Browsing | All opportunities, Jobs, Freelance projects, detail pages, search, facet-driven filters, sorting, pagination, saved opportunities, saved searches |
| Free tier | Browses every stored record after a 24 hour freshness delay, sees how many newer records are waiting, saves up to 10 |
| Matching | Transparent rule-based scoring (skills, title and keywords, category, seniority, location and remote, compensation, freshness) with hard filters that always win and stored reasons |
| Alerts | Instant emails or daily/weekly digests for subscribers and trials, daily cap, duplicate prevention, retries, failure tracking, one-click unsubscribe |
| Billing | Plans and entitlements in the database, a 7-day trial once per account, a development checkout that goes through a signed, idempotent webhook path; refused in production until a real provider is added |
| Administration | Operations overview, sources (enable, disable, configure, run now), collection runs, opportunity review and moderation, alert deliveries with retry, plan editing, users, roles, activity log |

## Opportunity categories

- **Jobs:** full-time, part-time, contract and temporary employment, internships, remote or not
- **Freelance projects:** fixed-price, hourly and independent contractor engagements

An item becomes a freelance project only when its source labels it as freelance or independent contractor work; a contract employment role stays a job. A user's profile decides whether they get alerts for jobs, projects or both, and the matching engine never crosses that line.

## Sources

| Source | Category | Method | Status |
|---|---|---|---|
| Arbeitnow | Job portal | Public JSON API, page links | Active |
| Remote OK | Specialist board | Public JSON API (attribution required) | Active |
| We Work Remotely | Specialist board | Public RSS feed | Active |
| Himalayas | Specialist board | Public JSON API, cursor pages | Active |
| Jobicy | Specialist board | Public JSON API, cursor pages | Active |
| Hacker News: Who is hiring? | Other | Official HN Firebase API | Active |
| Hacker News: Freelancer? Seeking freelancer? | Other | Official HN Firebase API | Testing: no thread newer than October 2025 exists, so runs finish with zero items |
| Freelancer.com | Freelance marketplace | Official API | Blocked: implemented and fixture-tested, disabled until a personal access token is configured and the API terms are reviewed |
| Remotive | Specialist board | Public API | Blocked: its robots.txt disallows the API path and its terms forbid showing jobs to collect signups; no adapter |

LinkedIn, Indeed, Wellfound, Upwork, Glassdoor and others are researched and documented as blocked or candidate sources in the registry below. Nothing is collected from behind a login, a paywall or an anti-bot system.

## Source registry workbook

`docs/project-alert-source-registry.xlsx` is the research and planning record for 69 sources (job portals, freelance marketplaces, specialist boards, company careers platforms). It is generated from `docs/source-registry/sources.json` and validated by a checker:

```sh
python -m pip install -r docs/source-registry/requirements.txt
make registry         # python docs/source-registry/build_registry.py
make registry-check   # python docs/source-registry/check_registry.py
```

Sheets: README, All Sources, Job Portals, Freelance Marketplaces, Source Integration Tracker, Countries and Coverage, Research Backlog. Edit the JSON, never the workbook. A source is marked Active only after its adapter is implemented, tested and has run successfully through the collection workflow; unverified statements are prefixed `Unverified:`. The workbook plans; the `source` table controls runtime behavior. `docs/source-registry/README.md` explains each field.

## Architecture

A modular monolith on the engineering standard: one API process, one worker process and a static web app, all from the same code base and image.

```mermaid
flowchart LR
    SRC["Permitted sources<br/>APIs and RSS"] -->|guarded fetch| W1
    subgraph Worker
        W1["source scheduler + collect"] --> ING["opportunity ingest<br/>normalize, dedupe, upsert"]
        ING -->|opportunity.match| M["matching<br/>hard filters + score"]
        M -->|notification rows| N["notification scheduler"]
        N -->|notification.deliver| D["email delivery<br/>cap, retry, DLQ"]
        DG["digest tick"] -->|notification.digest| D
    end
    ING --> PG[("PostgreSQL")]
    M --> PG
    D --> SMTP["SMTP provider"]
    API["API: Hono + oRPC"] --> PG
    WEB["Web app /app"] --> API
```

| Module (`apps/api/src`) | Responsibility |
|---|---|
| `source` | Source registry, adapter contract, guarded fetcher, scheduler tick, collection runs, health, admin procedures |
| `source/infrastructure/adapters` | One adapter per source plus normalization helpers in `source/domain/normalization` |
| `opportunity` | Ingest (hashing, dedupe, cross-source linking), public listing and facets, detail, saved items and searches, admin review, expiry |
| `profile` | Career profile with requirements and preferences |
| `subscription` | Plans, entitlement service, trial, checkout boundary, signed webhook ingestion, state machine, expiry |
| `matching` | Scoring, candidate selection, matches, backfill after profile or plan changes |
| `notification` | Preferences, scheduling, instant and digest delivery, unsubscribe, delivery admin |
| `platform` | Database, Redis, RabbitMQ (`JobQueueService` publishes after the surrounding transaction commits), mail, logging, config |

Background work runs on RabbitMQ queues with retry and dead-letter queues (`source.collect`, `opportunity.match`, `match.backfill`, `notification.deliver`, `notification.digest`). Schedules run in the worker under a Redis lock so only one replica ticks at a time. Sweepers recover lost messages: pending matches after 2 minutes, queued notifications after 10 minutes, collection runs that never started or stopped reporting after 15 minutes.

`docs/as-built-architecture.md` records the decisions and how they differ from the original design in `docs/technical-architecture.md`. `docs/source-adapters.md` describes how to add a source.

## Repository layout

```
apps/
  api/          Hono + oRPC + Effect + Drizzle; modules above, worker under src/worker
  api-e2e/      API integration tests against real services
  web/          React SPA served under /app (product pages and operations console)
  web-e2e/      Playwright tests
  landing/      Static marketing site served at /
packages/       schemas, contract, messages, permissions, activity, mail, queue, cache, ...
docs/           product requirements, architecture, source registry, operations runbooks
```

## Prerequisites

- Node 24 and pnpm 11, or moon + proto (`.prototools` pins node 24.22.1, pnpm 11.6.0, moon 2.4.3)
- Docker for PostgreSQL 17, Redis 7, RabbitMQ 4, Mailpit and an S3 compatible store
- Python 3.10 or newer with `openpyxl` only to rebuild the source registry workbook

## Getting started

```sh
make install                            # pnpm install
cp apps/api/.env.example apps/api/.env  # and apps/web/.env.example to apps/web/.env
make setup                              # services, migrations, seed (plans, sources, demo users)
make up                                 # api :3001, worker, web :5173/app/
```

Moon skips tasks marked `runInCI: false` when `CI=true` is set in your shell; unset it for local development tasks.

Seed logins (password `Password123` outside production):

| Account | Use |
|---|---|
| `admin@test.app` | Administrator: operations console, sources, deliveries, plans |
| `member@test.app` | Free account: browsing with the 24 hour delay, no alerts |
| `viewer@test.app` | Demo subscriber: Pro plan, career profile and instant alerts, so alerts flow as soon as the worker collects |

Mail is caught by Mailpit at `http://localhost:8025`. On first start the worker schedules every enabled source, so the database fills within a few minutes; alerts for the demo subscriber follow.

## Sample data

`make demo` loads a fictional, clearly labelled dataset so every screen has something to show without waiting for collection:

```sh
make demo            # remove any previous sample data and load it again
make demo-arrivals   # publish six fresh sample listings for the running worker to match and alert on
make demo-reset      # remove every sample record
```

Without `make` (Windows): `moon run api:demo-seed`, `api:demo-arrivals` or `api:demo-reset`, or `pnpm --filter @app/api demo seed`, `arrivals` or `reset`.

- 277 listings (jobs and freelance projects) from three disabled demo sources, linking to reserved `example.com`, `example.org` and `example.net` addresses and labelled as sample data in every description. They go through the same normalization and ingest as real sources, so cross-source duplicates, quality flags, expiry and the free plan's 24 hour delay behave exactly as they do for collected data
- A week of collection runs that leaves one demo source healthy, one degraded and one paused after repeated failures
- Seven personas covering every subscription state, with career profiles, alert preferences, saved opportunities and saved searches; their matches come from the real matching engine, and the paying ones have a history of sent, failed, skipped and pending alerts

| Account (password `Password123`, or `SEED_PASSWORD` when set) | Plan state | Use it to test |
|---|---|---|
| `alex.pro@demo.test` | Pro, active | Instant alerts, alert history with failures to retry, match feedback, saved searches |
| `sam.annual@demo.test` | Pro annual, active | Freelance-only profile, weekly digest, hourly rate minimum |
| `priya.pastdue@demo.test` | Pro, payment overdue | Access during the 3 day grace period |
| `maya.trial@demo.test` | Pro trial, 5 days left | Daily digest during a trial |
| `jordan.canceled@demo.test` | Pro, canceled | Access until the period ends, resuming |
| `leo.expired@demo.test` | Expired after a trial | Back on Free, no second trial |
| `nina.free@demo.test` | Free | The 24 hour delay, save limits, starting a trial |

The reset removes only what the sample creates (users on `demo.test`, the three demo sources with their listings, billing events prefixed `demo-`), and the command refuses to run with `NODE_ENV=production`. [docs/demo-data.md](docs/demo-data.md) walks through testing every feature with it.

## Environment variables

`apps/api/.env.example` lists every variable with comments; `envSchema` rejects missing or malformed values at boot. Product-specific ones:

| Variable | Purpose |
|---|---|
| `WEB_ORIGIN` | Public origin of the web app; used for CORS and every link in alert emails and checkout |
| `COLLECTOR_USER_AGENT`, `COLLECTOR_CONTACT_URL` | Honest identification sent with every outbound request |
| `COLLECTOR_CONCURRENCY` | How many sources the worker collects at once (default 2) |
| `COLLECTOR_ALLOW_PRIVATE_HOSTS` | Turns the private network guard off for local fixture servers; refused in production |
| `SCHEDULER_ENABLED`, `SCHEDULER_TICK_SECONDS` | Worker schedules and their tick (default 30 s) |
| `FREELANCER_ACCESS_TOKEN`, `HIMALAYAS_API_KEY` | Optional source credentials; a source that requires one is skipped until it is set |
| `BILLING_PROVIDER`, `BILLING_WEBHOOK_SECRET` | Billing provider (only `development` exists) and its webhook signing secret |
| `SMTP_URL`, `MAIL_FROM` | Outgoing mail; Mailpit in development |

Secrets live only in the environment or a secret manager; the admin console shows whether a credential is configured, never its value.

## Database

Drizzle owns the schema in `apps/api/src/platform/db/tables`; migrations live in `apps/api/drizzle`.

```sh
make db-migrate    # apply pending migrations
make db-generate   # generate a migration after a schema change (never hand-write SQL)
make db-seed       # plans and sources catalogs, admin, demo users outside production
```

The API and the worker also insert any missing plans and sources at startup without overwriting values an admin changed.

## Background worker and scheduled collection

`make worker` (or the `worker` service in `docker-compose.staging.yml`) runs:

| Job | Schedule or queue |
|---|---|
| Source scheduler | Every tick: queues due sources, reaps stale runs |
| Collection | `source.collect`, bounded by `COLLECTOR_CONCURRENCY` |
| Matching | `opportunity.match`, `match.backfill`, sweep every tick |
| Alert delivery | `notification.deliver` (2 consumers, 4 attempts, backoff 30 s x4), `notification.digest` |
| Digests and notification sweep | Every tick |
| Opportunity expiry | Hourly: deadline passed, or not seen for 45 days (jobs) or 14 days (projects); never because one run missed it |
| Subscription expiry | Every 5 minutes |

Each source carries its own interval, page and record limits, request rate, timeout and failure threshold (editable in Operations, Sources). A source auto-pauses after its failure threshold; a failure never affects other sources.

## Adding a source

Research it first in `docs/source-registry/sources.json` (official access method, terms, robots.txt, limits) and regenerate the workbook. Then follow `docs/source-adapters.md`: write a `TSourceAdapter`, add fixtures and tests, add a catalog entry, and update the tracker only after a successful live run.

## Subscriptions and billing

Plans live in the `plan` table, seeded from `PLAN_CATALOG` (`apps/api/src/subscription`): Free, Pro monthly and Pro yearly with placeholder prices that admins edit in Operations, Plans. One entitlement service decides access everywhere on the server: listing delay, save limits, alerts, instant alerts, channels, match explanations and daily caps. Subscription states: trialing, active, past due (3 day grace), canceled (access until period end) and expired, with every transition recorded.

Only the `development` provider exists. Checkout opens a simulator page that never charges; completing it creates an event signed with HMAC-SHA256 that goes through the same webhook path (`POST /api/billing/webhooks/:provider`, header `x-billing-signature: t=<unix>,v1=<hex>`, 5 minute tolerance, idempotent by event id). In production checkout is refused and the development webhook is not registered, so no payment can be implied. To add a real provider, implement the provider port in `subscription/domain` and register it with its own credentials.

## Email

Alerts go through `@app/mail` (nodemailer over SMTP). Point `SMTP_URL` at your provider and set `MAIL_FROM` to an address on a domain with SPF, DKIM and DMARC configured. Every alert email carries `List-Unsubscribe` and `List-Unsubscribe-Post` headers; the one-click endpoint is `POST /api/notifications/unsubscribe/:token`.

## Testing

```sh
make check   # Biome
make build   # architecture rules, migration safety check, typecheck, web build
make test    # unit tests (fakes, no network)
make e2e     # API and browser end-to-end suites against real services
```

Adapters are tested against trimmed real responses in `apps/api/src/source/infrastructure/adapters/__fixtures__`, so routine tests never call live sites.

## Deployment

One container image serves the API, the web app and the landing page; the worker runs from the same image. See `Dockerfile`, `docker-compose.staging.yml` and `docs/operations/deployment.md`. Run migrations before rolling out, set `NODE_ENV=production`, HTTPS origins, `METRICS_TOKEN`, a real `SMTP_URL` and `SEED_PASSWORD` for the first admin.

## Administration

Sign in as an admin and open Operations: the overview shows source health, opportunity counts, delivery success and subscriptions; Sources enables, disables, tunes and runs sources; Collection runs shows every run with counts and errors; Opportunity review hides, closes, reopens or unlinks duplicates; Alert deliveries shows failures and retries them; Plans edits prices and entitlements. Every admin action is in the activity log.

## Troubleshooting

| Symptom | Check |
|---|---|
| `moon run` says no tasks found | `CI=true` is set; run with it unset |
| Nothing is collected | The worker is running and `SCHEDULER_ENABLED=true`; Operations, Sources shows the last error |
| A source is paused | It reached its failure threshold; read the last run error, then enable it again |
| Free accounts see no results on a new install | Expected for 24 hours: the banner shows how many newer records are waiting |
| No alert emails | The user has an alert entitlement, email alerts on, not paused, and today's cap not reached; Operations, Alert deliveries shows failures |
| Links in emails point to the wrong host | Set `WEB_ORIGIN` to the public web origin |

## Known limitations

- Freelance coverage is thin: Freelancer.com waits for a token and a terms review, the Hacker News freelancer thread has not run since October 2025, and most freelance items are contractor listings from job boards
- Salary written only inside a description (common on We Work Remotely) is not parsed, so it shows as not specified
- Industry is not derived from listings yet, so the industry preference does not affect scores
- Skills come from a dictionary, so a description that mentions a term in passing can add an unrelated skill
- Matching is rule based; no embeddings or language models are used
- Email is the only alert channel
- No real payment provider is integrated
- The engineering standard's reference notes module is still present behind its own permissions and is not part of the product navigation

## Version and health

The root `package.json` version is the single source of truth, served at `GET /api/health`; `GET /ready` checks dependencies and `GET /metrics` serves Prometheus metrics behind `METRICS_TOKEN`. Every change bumps the version, as `AGENTS.md` explains.

## Documentation

| Document | Answers |
|---|---|
| [AGENTS.md](AGENTS.md) | Rules for contributors and agents |
| [docs/PRD.md](docs/PRD.md), [docs/functional-requirements.md](docs/functional-requirements.md) | Product requirements |
| [docs/technical-architecture.md](docs/technical-architecture.md) | The original target architecture |
| [docs/as-built-architecture.md](docs/as-built-architecture.md) | What is built and why it differs |
| [docs/source-adapters.md](docs/source-adapters.md) | Adding and verifying a source |
| [docs/source-registry/README.md](docs/source-registry/README.md) | The source registry workbook |
| [docs/adding-a-module.md](docs/adding-a-module.md), [docs/effect-services.md](docs/effect-services.md) | API module conventions |
| [docs/demo-data.md](docs/demo-data.md) | Testing every feature with the sample data |
| [docs/operations/](docs/operations/) | Deployment, backups, runbooks, alerting, logging |
