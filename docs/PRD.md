# Project Alert: Product Requirements Document

Last updated: 2026-10-18 · Living version: [Project Alert PRD on Claude](https://claude.ai/code/artifact/d3858539-e342-49b2-8c6b-c0e90504713d)

Companion documents: [Functional Requirements](functional-requirements.md) · [Technical Architecture](technical-architecture.md)

## 1. Product overview

Project Alert watches freelance marketplaces and job boards on a schedule, matches every new posting against each user's CV, and pushes the relevant ones to paying subscribers within minutes. Free users keep a delayed job feed and a daily digest, so the trial leads to a clear upgrade.

The detailed requirements live in [functional-requirements.md](functional-requirements.md) and the system design in [technical-architecture.md](technical-architecture.md).

**Problem**

- Freelancers and job seekers check many sites every day to find postings that fit their skills
- Good freelance projects collect proposals quickly, so seeing a posting early improves the chance of winning it (hypothesis, validated in Phase 0)
- Keyword filters on each site are coarse and return many postings that do not fit the user's real skills

**Solution**

- One deduplicated feed built from many sources
- A skill profile extracted from the user's CV and confirmed by the user
- A 0 to 100 match score with a plain-language reason for every posting
- Live alerts for subscribers by email, Telegram, WhatsApp, web push and in-app notification

**Value proposition:** see the projects that fit you first, without opening ten tabs.

## 2. Goals, non-goals and success metrics

The MVP succeeds when a new user receives a relevant alert within 24 hours and at least 5% of trials convert to Pro. The targets below are starting points and are recalibrated after Phase 0.

**Business goals**

- Prove that faster, better-matched alerts are worth paying for in the Indonesian freelance market
- Build a compliant source network (official APIs, feeds and partnerships) that is hard to copy
- Keep infrastructure and AI cost per active user low enough for a subscription priced in IDR

| Metric | Definition | Initial target |
|---|---|---|
| North Star | Relevant alerts clicked per active subscriber per week | ≥ 5 |
| Activation | New users who upload a CV and receive a first match within 24 hours | ≥ 60% |
| Relevance | Alerts rated "relevant" out of all alerts that received feedback | ≥ 70% |
| Alert latency | Job stored to instant alert sent, p95 | ≤ 2 minutes |
| Freshness | Job published at source to job stored, p50, P1 sources | ≤ 15 minutes |
| Trial conversion | Trials that become Pro within 7 days of trial end | ≥ 5% |
| Monthly churn | Pro subscribers who cancel or lapse per month | ≤ 8% |
| Scraper health | Successful runs out of all runs, rolling 7 days | ≥ 95% |
| Duplicate leakage | Alerts that duplicate a job already sent to the same user | < 2% |
| AI cost | LLM and embedding cost per active user per month | Set after the Phase 0 benchmark |

**Non-goals**

- Applying to jobs on the user's behalf
- Acting as a marketplace: no payments between clients and freelancers
- Scraping sites whose terms forbid it, or content behind a login
- Bypassing CAPTCHAs, paywalls or anti-bot protection
- Native mobile apps in the MVP (PWA and web push cover mobile first)

## 3. Target users and personas

The primary MVP persona is the freelance specialist who wins work by bidding early. Job seekers use the same engine at a slower cadence, and teams arrive in v2.

| Persona | Context | Job to be done | Plan fit |
|---|---|---|---|
| Freelance specialist (developer, designer, writer, marketer) | Works across several marketplaces; income depends on winning bids | "When a project that fits my stack is posted, tell me immediately so I can bid first" | Pro |
| Job seeker (fresh graduate to senior) | Looking for full-time, contract or remote roles | "Send me roles that match my experience once a day so I miss nothing" | Free or Pro |
| Small agency or team | Bids on projects across several skills | "Watch projects for my whole team's skills in one place" | Team (v2) |
| Internal admin | Runs sources, data quality and support | "Know at once when a source breaks and fix it without a deploy" | Admin console |

**Market assumption:** Indonesia first (Bahasa Indonesia and English UI, IDR pricing, local payment methods), with global remote sources from day one because many Indonesian freelancers bid on international projects. The owner confirms this in the open questions.

## 4. Key user journeys

Three journeys carry the business: a visitor reaching a first match, a subscriber acting on a live alert, and a trial ending in either payment or Free.

**Journey A: visitor to first match**

1. Lands on the marketing site from search, ads or a referral, and sees sample alerts and pricing
2. Signs up with Google or a one-time code sent by email
3. Uploads a CV (PDF or DOCX) or builds a profile manually
4. Reviews the extracted roles and skills, then sets preferences: job type, budget, location, language, excluded keywords
5. Chooses channels: email is on by default, Telegram is optional
6. The 7-day trial starts: the feed fills with matching jobs from the last 30 days and live alerts switch on

**Journey B: live alert to application (subscriber)**

1. A new project appears on a source and the scraper picks it up within that source's interval
2. The user receives a Telegram message with title, budget, match score and reason
3. One tap opens the original posting through a tracked redirect; other taps save it or mark it irrelevant
4. The user marks the job as applied in the dashboard

**Journey C: trial end**

1. The user receives reminders on day 5 and day 7 of the trial
2. A user who pays (QRIS, virtual account, e-wallet or card) stays on Pro with live alerts
3. A user who does not pay moves to Free: new jobs appear in the feed after 24 hours, plus a daily top-5 digest, with an upgrade button everywhere

## 5. Plans, trial and entitlements

Every new user gets a 7-day Pro trial without a card. Free keeps the job list but not live alerts, which are the reason to pay. Pro pricing is an open question; all quotas below are stored as plan configuration and change without a deploy.

| Entitlement | Trial (7 days) | Free | Pro |
|---|---|---|---|
| Instant live alerts | Yes | No | Yes |
| New jobs visible in the feed | Immediately | After 24 hours | Immediately |
| Digest | Daily | Daily, top 5 | Daily or weekly, optional |
| Alert profiles (sets of roles and skills) | 3 | 1 | 5 |
| Channels | Email, Telegram, in-app | Email, in-app | Email, Telegram, in-app; WhatsApp and web push from v1.1 |
| Match score and reasons | Full | Score only | Full |
| Feed history | 30 days | 7 days | 90 days |
| Saved jobs | Unlimited | 10 | Unlimited |
| Instant alerts per day | 30 | Not applicable | 30 by default, user can change it up to 100 |

**Trial rules**

- The trial starts when onboarding completes (profile saved), not at sign-up, so all 7 days are usable
- One trial per verified email and per verified phone number
- A trial that ends without payment downgrades to Free automatically; profile, preferences and history are kept
- A Free user can upgrade at any time, and live alerts resume within 1 minute of a confirmed payment

## 6. MVP scope

The MVP covers the full loop from scrape to paid alert for 15 to 20 compliant sources; anything that does not serve that loop waits for v1.1 or later.

**In the MVP**

- Marketing site with pricing, FAQ and SEO basics
- Sign-in with Google or an email one-time code; admin accounts with TOTP 2FA
- CV upload with AI extraction, manual profile editing and alert profiles
- Rust scheduler and scraper for API, RSS and permitted HTML sources, with health monitoring
- Ingestion pipeline with normalization, enrichment and two-level deduplication
- Matching engine with explainable scores and feedback buttons
- Instant alerts by email, Telegram and in-app; daily and weekly digests
- 7-day trial, Free and Pro plans, Xendit payments (QRIS, virtual account, e-wallet, card)
- Admin console for sources, jobs, skills taxonomy, users, delivery queues and billing

**Later (v1.1 and v2)**

- WhatsApp and web push channels, installable PWA (v1.1)
- Application tracker, referrals and promo codes (v1.1)
- Headless-browser sources (v1.1)
- AI proposal drafting, Team plan, native mobile apps, personalised ranking (v2)

**Never**

- Auto-applying, payments between clients and freelancers, or scraping behind logins and anti-bot walls

## 7. Release plan

The release runs in four phases, and each phase starts only when the gate before it is met. Durations are estimates for a team of three to four engineers and are recalibrated after Phase 0.

```mermaid
flowchart LR
    P0["<b>Phase 0: Validate</b><br/>about 3 weeks<br/>5 API or RSS sources<br/>scraper + scheduler<br/>email and Telegram<br/>50 beta users<br/>no billing"]
    G1{{"Gate 1<br/>relevance ≥ 70%<br/>10 users ready to pay"}}
    MVP["<b>MVP: Paid launch</b><br/>about 8 weeks<br/>site, auth, CV upload<br/>feed, trial, Pro<br/>Xendit payments<br/>15 to 20 sources<br/>admin console"]
    G2{{"Gate 2<br/>activation ≥ 60%<br/>alert p95 ≤ 2 min"}}
    V11["<b>v1.1: Retention</b><br/>about 6 weeks<br/>WhatsApp, web push<br/>PWA, job tracker<br/>referrals, promos<br/>40+ sources<br/>headless sources"]
    G3{{"Gate 3<br/>trial conversion ≥ 5%<br/>churn ≤ 8% a month"}}
    V2["<b>v2: Expansion</b><br/>after v1.1 is stable<br/>AI proposal drafts<br/>Team plan<br/>personal ranking<br/>source partnerships<br/>mobile apps"]
    P0 --> G1 --> MVP --> G2 --> V11 --> G3 --> V2
```

Phase 0 has no billing on purpose, so sources and relevance are proven first; Gate 1 also needs at least 10 beta users who say they would pay. Gate numbers follow the success metrics in section 2.

## 8. Risks and open questions

Source access is the largest risk: without legal, stable sources, no matching quality matters. Phase 0 therefore proves sources and relevance before billing is built.

| Risk | Impact | Mitigation |
|---|---|---|
| A source forbids scraping, changes its terms or sends a takedown | High | Official channels first, per-source compliance review, takedown handled within 24 hours, partnerships |
| Scam postings reach users | High | Scam scoring, no instant alerts for flagged jobs, report button, admin review queue |
| CV data breach | High | Encryption, least-privilege access, audit log, PDP Law incident process (notice within 3 × 24 hours) |
| Low relevance drives churn | High | One-tap feedback, threshold presets, weekly sample review, weight calibration |
| Site markup changes break adapters | Medium | Snapshot-based contract tests, zero-yield detection, re-parse from stored snapshots |
| IP blocks or rate limiting | Medium | Respect limits, lower frequency, seek an official API; never evade blocks |
| Alert volume hurts email reputation | Medium | Daily caps, digests, separate sending subdomain, one-click unsubscribe |
| LLM and WhatsApp cost grows faster than revenue | Medium | Dictionary extraction first, cache by content hash, batch processing, WhatsApp for Pro only with a daily cap |
| Two languages (Rust and TypeScript) stretch a small team | Medium | Rust only for scheduler, scraper and ingestion; shared contracts in protobuf and JSON Schema |
| Trial abuse | Low | One trial per verified email and phone |

**Open questions for the owner**

- [ ] Indonesia only at launch, or global from day one? This decides sources, languages and payment providers
- [ ] Freelance projects only in the MVP, or full-time jobs too?
- [ ] Pro price (monthly and yearly) and trial length (7 or 14 days)?
- [ ] Xendit or Midtrans, and which legal entity is the merchant of record?
- [ ] WhatsApp in the MVP or v1.1, given per-message cost?
- [ ] Which five sources matter most for Phase 0?
- [ ] Hosting budget: managed cloud (recommended in the architecture document) or a lean VPS setup?
- [ ] AI model per task: Claude Opus 5.5 everywhere, or a cheaper model for bulk job enrichment after an eval (cost comparison in the architecture document)?
- [ ] Public SEO job pages (FR-LP-05), given copyright risk on source content?
- [ ] Is the Project Alert name and domain secured?

## 9. Glossary

| Term | Meaning |
|---|---|
| Source | One site or API that Project Alert monitors, with its own adapter, schedule and compliance status |
| Adapter | Rust code (or a declarative selector config) that turns one source's responses into raw job items |
| Scrape run | One scheduled execution of an adapter against its source |
| Raw job item | A posting as extracted from a source, before normalization |
| Job | A normalized, enriched posting stored in PostgreSQL |
| Cluster | A group of jobs from different sources that describe the same opportunity; users are alerted once per cluster |
| Skill taxonomy | The canonical list of skills and roles, with aliases such as "ReactJS" for React |
| Alert profile | A user's saved set of target roles, skills, filters, threshold and frequency |
| Match | A job cluster scored above an alert profile's threshold |
| Match score | A 0 to 100 score combining skill overlap, semantic similarity, role, seniority and freshness |
| Router | The service that decides, per match, between an instant alert, a digest or no alert |
| Digest | A scheduled summary of matches (hourly, daily or weekly) |
| Entitlement | What a user's plan allows at this moment (channels, quotas, instant alerts), served by one function |
| Quiet hours | A user-defined window in which instant alerts are held and later sent as one summary |
| DLQ | Dead-letter queue: messages that failed every retry, kept for inspection and replay |
