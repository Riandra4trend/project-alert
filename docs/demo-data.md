# Testing with sample data

`make demo` fills a local database with a fictional dataset so every page of Project Alert can be tested in minutes, without waiting for real collection. This guide explains what it creates and walks through each feature with it.

## Commands

```sh
make setup           # once: services, migrations, plans, sources and the admin account
make demo            # load the sample data (rerun at any time to start over)
make up              # api, worker and web
make demo-arrivals   # publish six fresh listings for the worker to match and alert on
make demo-reset      # remove the sample data
```

`make` is not installed by default on Windows. Without it, run the same tasks with moon (`moon run api:demo-seed`, `api:demo-arrivals`, `api:demo-reset`, and `moon run api:dev api:worker web:dev` for the app) or with pnpm (`pnpm --filter @app/api demo seed`, `arrivals` or `reset`). Every command refuses to run with `NODE_ENV=production`.

## What it creates

| Data | Details |
|---|---|
| Demo sources | Demo Careers Hub (job portal, healthy), Demo Remote Collective (jobs and projects, degraded after a partial run), Demo Gig Market (freelance marketplace, paused after five failed runs). All three are disabled, so the scheduler never runs them |
| Collection runs | 28 runs per demo source over the last week, with counts, durations and error kinds |
| Listings | 277 jobs and freelance projects: fictional companies, 14 job locations, salaries and rates in several currencies, missing and unreadable pay, deadlines, expired listings, three hidden and three closed listings, suspect and partial records, and the same jobs posted on two sources so they link as duplicates |
| Freshness | About one listing in eight was first seen in the last 24 hours, the rest over the past four weeks |
| Personas | Seven accounts, one for every subscription state, each with a career profile, alert preferences, saved opportunities and saved searches |
| Matches | Produced by the real matching engine for every account with a profile and alerts, including `viewer@test.app` |
| Alert history | Sent, failed (with every delivery attempt logged), skipped and pending alerts, plus a sent digest for the digest personas |
| Billing | Subscription events and processed billing events that match each persona's state |

Listings are built from raw source-like records and passed through the same normalization (skills, category, seniority, eligibility, compensation, data quality) and ingest (hashing, deduplication, duplicate linking) as collected data. Links use the reserved `example.com`, `example.org` and `example.net` domains, and every description says it is sample data.

The reset deletes only users on `demo.test`, the three demo sources and their listings (with their matches, alerts and saves), and billing events whose id starts with `demo-`. Real sources, collected listings and the seed accounts stay untouched.

## Personas

Every persona uses the seed password, `Password123` unless `SEED_PASSWORD` is set.

| Account | Plan state | Profile | Alerts |
|---|---|---|---|
| `alex.pro@demo.test` | Pro, active | Senior backend engineer, remote, United States, minimum USD 110,000 | Instant; 8 sent, 2 failed, 1 skipped; feedback on 4 matches |
| `sam.annual@demo.test` | Pro annual, active | Freelance data engineer, freelance projects only, minimum USD 40 an hour | Weekly digest; 4 sent in the last digest, 3 pending |
| `priya.pastdue@demo.test` | Pro, payment overdue since yesterday | Platform engineer, remote, Portugal | Instant; 4 sent, 1 skipped |
| `maya.trial@demo.test` | Pro trial, started 2 days ago | Product designer, Netherlands | Daily digest; 5 sent, newer ones pending |
| `jordan.canceled@demo.test` | Pro, canceled, 9 days of access left | Growth and content marketer, United States | Daily digest; 4 sent, 2 pending |
| `leo.expired@demo.test` | Expired after a trial | Data scientist | None (Free entitlements, trial already used) |
| `nina.free@demo.test` | Free, never subscribed | Customer support specialist, remote | None; 9 of 10 saved opportunities and 1 of 1 saved search used |

`admin@test.app`, `member@test.app` and `viewer@test.app` from `make setup` keep working alongside them.

## Walkthrough

### Free browsing and limits

1. Sign in as `nina.free@demo.test` and open All opportunities. A banner says how many newer opportunities unlock after 24 hours; nothing first seen in the last day is listed
2. Open Saved: nine opportunities are there. Save one more from a listing, then try another: the free limit of ten stops it
3. Try to save a second search: the free limit of one stops it
4. Open Subscription and billing and choose Start free trial. With the worker running, the dashboard fills with matches within seconds and the delay banner disappears

### Search, filters and details

1. Search for `Payments Platform`, `Kubernetes`, `Shopify storefront` or `dbt models` to find sample listings among collected ones
2. On Jobs, filter by employment type, seniority, minimum salary and currency; on Freelance projects, by pricing model, budget and category
3. Open a listing: the source name, the original link and the freshness are shown; pay that a source did not state reads as not specified. Projects show duration, workload, deliverables, client country, rating, verification, proposal deadline and bids. Jobs posted on two demo sources show the other source under Also listed on

### Matching and alert history

1. Sign in as `alex.pro@demo.test`. The dashboard shows the plan, profile completeness and recent matches with scores
2. Open My alerts. Matches lists every match with its reasons and missing skills; the four highest scores already carry feedback. History shows sent, failed and skipped alerts; filter it by status. Settings changes frequency, delivery time, pause and daily limit
3. Edit the profile (for example lower the match threshold) and save: the worker looks through the last 14 days again and adds the matches that now qualify

### Live alerts

1. Keep the worker running and open Mailpit at `http://localhost:8025`
2. Run `make demo-arrivals`. Six listings aimed at the personas arrive and are matched within seconds:
   - Alex gets instant emails for the payments backend and Kubernetes platform roles, Priya for the Kubernetes one
   - Maya, Jordan and Sam get the new matches as digest alerts
3. A digest goes out at the persona's delivery time, 08:00 in its time zone unless changed in My alerts, Settings. Maya and Jordan get at most one a day, Sam one a week on Mondays, and each digest carries everything pending at that moment. Matches that arrive after the day's digest wait for the next one, so publish arrivals before the delivery time to see them in a digest

Each account can receive 20 alerts a day; matches beyond that wait for the next digest. Real collection by the worker counts too, so `viewer@test.app` often reaches the limit early. `make demo` recreates the personas, which starts their count again.

### Subscriptions and billing

- `maya.trial@demo.test` shows the days left in the trial; cancel and resume it
- `jordan.canceled@demo.test` keeps Pro until the period ends and can resume
- `priya.pastdue@demo.test` shows Payment overdue while access continues through the grace period
- `leo.expired@demo.test` is back on Free and cannot start a second trial; upgrading goes through the development checkout, which never charges

### Operations console

Sign in as `admin@test.app` and open Operations:

1. Overview shows source health, opportunity counts, delivery success and subscription counts
2. Sources lists Demo Gig Market as paused and failing, Demo Remote Collective as degraded and Demo Careers Hub as healthy. Run now on a demo source records a skipped run with "No adapter is registered for this source."
3. Collection runs filters by source and status; the failed and partial runs carry their error kind and message
4. Opportunity review filters by quality (suspect, partial), hidden listings and duplicates; hide, close, reopen or unlink one
5. Alert deliveries shows Alex's two failed alerts with the mail error. Choose Retry: with the worker running, the email arrives in Mailpit
6. Plans edits prices and entitlements

## Notes

- Sample and collected data live side by side. Searching for the titles above is the quickest way to find sample listings
- Dates are relative to when `make demo` ran: trials, grace periods and canceled periods move on as days pass, and the worker expires them on schedule. Rerun `make demo` for a fresh start
- The last digest of Maya and Jordan is dated the day before the seed and Sam's six days before, so their first digest after `make demo` goes out at their next delivery time: right away when 08:00 has already passed in their time zone (for Sam, only on a Monday)
