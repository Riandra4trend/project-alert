---
title: How Project Alert collects jobs and freelance projects
description: Which sources Project Alert reads, the rules every request follows, and why a listing sometimes says a detail is not specified.
publishedAt: 2026-10-25
tags:
  - sources
---

Project Alert does not invent listings and does not copy them from places that forbid it. Every opportunity comes from a source that offers an official API or a public feed, and every listing links back to where it was posted so you can check it and apply there.

## The sources

Today the collection engine reads Remote OK, We Work Remotely, Himalayas, Jobicy, Arbeitnow and the monthly Hacker News "Who is hiring?" thread. Each one is checked before it is added: its terms, its published request limits, its robots.txt rules and whether it asks for attribution. Sources that do not allow automated access, or that would need a login, a paywall or a way around anti-bot protection, are not collected. They stay on a research list instead.

## The rules every request follows

- Requests go only to the hosts a source's integration is allowed to reach
- Each request names Project Alert and a contact address in its User-Agent
- robots.txt is read first, and a path it disallows is never requested
- Requests are spaced out to stay inside each source's limits; a source that answers "forbidden" is left alone, and one that answers "too many requests" is retried only after the wait it asks for
- A source that keeps failing pauses itself, and one broken source never stops the others

## What happens to a listing

Each listing is turned into the same shape: title, organization, where it can be done from, pay, skills, dates and the original link. When a source does not state something, such as the currency of a salary or who may apply, the listing says it is not specified. Project Alert never guesses those details, because a wrong guess is worse than an honest gap.

The same role posted on two boards is grouped into one opportunity when the organization and the title match, and both original links are kept. You see it once, and you are alerted about it once.

## How fresh it is

Every listing shows when the source published it, when Project Alert first saw it and when it was last seen. A listing is not marked closed just because one collection run missed it; it expires when its deadline passes or after weeks without being seen again.
