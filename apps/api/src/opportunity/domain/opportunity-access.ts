import { FRESHNESS, type TFreshness } from "@app/schemas";
import { match, P } from "ts-pattern";
import {
	hoursAfter,
	hoursBefore,
	MS_PER_DAY,
	MS_PER_HOUR,
} from "#/opportunity/domain/opportunity-time.ts";

const NO_DELAY = 0;
const FRESHNESS_NEW_MS = 24 * MS_PER_HOUR;
const FRESHNESS_RECENT_MS = 7 * MS_PER_DAY;

export const listingCutoffOf = (now: Date, delayHours: number): Date | null =>
	delayHours > NO_DELAY ? hoursBefore(now, delayHours) : null;

export const isListingLocked = (
	firstSeenAt: Date,
	cutoff: Date | null,
): boolean => cutoff !== null && firstSeenAt.getTime() > cutoff.getTime();

export const unlockAtOf = (firstSeenAt: Date, delayHours: number): Date =>
	hoursAfter(firstSeenAt, delayHours);

export const freshnessOf = (publishedAt: Date | null, now: Date): TFreshness =>
	match(publishedAt)
		.with(P.nullish, (): TFreshness => FRESHNESS.UNKNOWN)
		.otherwise(
			(date): TFreshness =>
				match(now.getTime() - date.getTime())
					.when(
						(age): boolean => age < FRESHNESS_NEW_MS,
						(): TFreshness => FRESHNESS.NEW,
					)
					.when(
						(age): boolean => age < FRESHNESS_RECENT_MS,
						(): TFreshness => FRESHNESS.RECENT,
					)
					.otherwise((): TFreshness => FRESHNESS.OLDER),
		);
