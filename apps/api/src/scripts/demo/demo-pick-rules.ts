import { A } from "@mobily/ts-belt";
import { DEMO_MS, DEMO_VOLUME } from "#/scripts/demo/demo-constants.ts";
import type { TDemoRandom } from "#/scripts/demo/demo-random.ts";

export type TEvery = readonly [number, number];

type TAgeBand = {
	upTo: number;
	minMs: number;
	maxMs: number;
};

export const DEMO_PICK_RULE = {
	EXPIRED: [30, 10] as TEvery,
	HIDDEN: [45, 33] as TEvery,
	CLOSED: [30, 17] as TEvery,
	IMPLAUSIBLE: [41, 20] as TEvery,
	UNPARSED: [12, 5] as TEvery,
	TWIN: [12, 3] as TEvery,
	PUBLISH_LAG_MS: 6 * DEMO_MS.HOUR,
	DEADLINE_MIN_MS: 5 * DEMO_MS.DAY,
	DEADLINE_MAX_MS: 40 * DEMO_MS.DAY,
	EXPIRED_MIN_MS: DEMO_MS.DAY,
	EXPIRED_MAX_MS: 6 * DEMO_MS.DAY,
	PROPOSAL_MIN_MS: 2 * DEMO_MS.DAY,
	PROPOSAL_MAX_MS: 14 * DEMO_MS.DAY,
	TWIN_MIN_MS: 20 * DEMO_MS.HOUR,
	TWIN_MAX_MS: 48 * DEMO_MS.HOUR,
	RATING_MIN: 3.6,
	RATING_DIGITS: 1,
	RATING_SPREAD: 1.4,
	RATING_STEP: 0.1,
	VERIFIED_SHARE: 0.7,
	QUALIFICATION_SHARE: 0.5,
	BIDS_MAX: 45,
} as const;

const AGE_BANDS: readonly TAgeBand[] = [
	{
		upTo: DEMO_VOLUME.FRESH_SHARE,
		minMs: 10 * DEMO_MS.MINUTE,
		maxMs: 23 * DEMO_MS.HOUR,
	},
	{
		upTo: DEMO_VOLUME.FRESH_SHARE + DEMO_VOLUME.WEEK_SHARE,
		minMs: DEMO_MS.DAY,
		maxMs: 7 * DEMO_MS.DAY,
	},
	{ upTo: 1, minMs: 7 * DEMO_MS.DAY, maxMs: 29 * DEMO_MS.DAY },
];

const INDEX_WIDTH = 4;
const INDEX_PAD = "0";

export const isEvery = (index: number, rule: TEvery): boolean =>
	index % rule[0] === rule[1];

export const externalIdOf = (prefix: string, index: number): string =>
	`${prefix}${String(index).padStart(INDEX_WIDTH, INDEX_PAD)}`;

export const seenAtOf = (rng: TDemoRandom, now: Date): Date => {
	const draw = rng.next();
	const band =
		A.find(AGE_BANDS, (candidate): boolean => draw < candidate.upTo) ??
		A.getUnsafe(AGE_BANDS, AGE_BANDS.length - 1);
	return new Date(now.getTime() - rng.int(band.minMs, band.maxMs));
};

export const publishedAtOf = (rng: TDemoRandom, seenAt: Date): Date =>
	new Date(seenAt.getTime() - rng.int(0, DEMO_PICK_RULE.PUBLISH_LAG_MS));
