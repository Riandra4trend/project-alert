import { match } from "ts-pattern";
import { DEMO_BUSINESS_BRIEFS } from "#/scripts/demo/demo-briefs-business.ts";
import { DEMO_TECH_BRIEFS } from "#/scripts/demo/demo-briefs-tech.ts";
import { DEMO_CLIENT_PLACES } from "#/scripts/demo/demo-client-places.ts";
import {
	DEMO_EXTERNAL_PREFIX,
	DEMO_MODERATION,
	DEMO_VOLUME,
	type TDemoModeration,
	type TDemoSourceId,
} from "#/scripts/demo/demo-constants.ts";
import type { TDemoJobPick } from "#/scripts/demo/demo-job-listing.ts";
import {
	DEMO_EMPLOYMENTS,
	DEMO_LEVELS,
	DEMO_PAY_KIND,
	DEMO_QUALIFICATIONS,
	DEMO_UNPARSED_PAY,
	DEMO_VISA_OPTIONS,
	type TDemoPayKind,
} from "#/scripts/demo/demo-job-terms.ts";
import { roundTo } from "#/scripts/demo/demo-listing.ts";
import {
	DEMO_CLIENTS,
	DEMO_EMPLOYERS,
} from "#/scripts/demo/demo-organizations.ts";
import { DEMO_JOB_PLACES } from "#/scripts/demo/demo-places.ts";
import type { TDemoProjectPick } from "#/scripts/demo/demo-project-listing.ts";
import {
	DEMO_PICK_RULE,
	externalIdOf,
	isEvery,
	publishedAtOf,
	seenAtOf,
	type TEvery,
} from "#/scripts/demo/demo-pick-rules.ts";
import type { TDemoRandom } from "#/scripts/demo/demo-random.ts";
import { DEMO_BUSINESS_ROLES } from "#/scripts/demo/demo-roles-business.ts";
import { DEMO_TECH_ROLES } from "#/scripts/demo/demo-roles-tech.ts";

const ROLES = [...DEMO_TECH_ROLES, ...DEMO_BUSINESS_ROLES];
const BRIEFS = [...DEMO_TECH_BRIEFS, ...DEMO_BUSINESS_BRIEFS];

const payKindOf = (rng: TDemoRandom, index: number): TDemoPayKind => {
	const missing = rng.chance(DEMO_VOLUME.MISSING_PAY_SHARE);
	return match(index)
		.when(
			(value): boolean => isEvery(value, DEMO_PICK_RULE.IMPLAUSIBLE),
			(): TDemoPayKind => DEMO_PAY_KIND.IMPLAUSIBLE,
		)
		.when(
			(value): boolean => isEvery(value, DEMO_PICK_RULE.UNPARSED),
			(): TDemoPayKind => DEMO_PAY_KIND.UNPARSED,
		)
		.otherwise(
			(): TDemoPayKind =>
				missing ? DEMO_PAY_KIND.MISSING : DEMO_PAY_KIND.KNOWN,
		);
};

const deadlineOf = (
	rng: TDemoRandom,
	index: number,
	now: Date,
): Date | null => {
	const scheduled = rng.chance(DEMO_VOLUME.DEADLINE_SHARE);
	const offset = scheduled
		? rng.int(DEMO_PICK_RULE.DEADLINE_MIN_MS, DEMO_PICK_RULE.DEADLINE_MAX_MS)
		: 0;
	return match({ expired: isEvery(index, DEMO_PICK_RULE.EXPIRED), scheduled })
		.with(
			{ expired: true },
			(): Date =>
				new Date(
					now.getTime() -
						rng.int(
							DEMO_PICK_RULE.EXPIRED_MIN_MS,
							DEMO_PICK_RULE.EXPIRED_MAX_MS,
						),
				),
		)
		.with({ scheduled: true }, (): Date => new Date(now.getTime() + offset))
		.otherwise((): null => null);
};

const moderationOf = (
	index: number,
	rule: TEvery,
	moderation: TDemoModeration,
): TDemoModeration =>
	isEvery(index, rule) ? moderation : DEMO_MODERATION.NONE;

export const jobPickOf = (
	rng: TDemoRandom,
	sourceId: TDemoSourceId,
	index: number,
	now: Date,
): TDemoJobPick => {
	const seenAt = seenAtOf(rng, now);
	return {
		sourceId,
		externalId: externalIdOf(DEMO_EXTERNAL_PREFIX.JOB, index),
		organization: rng.pick(DEMO_EMPLOYERS),
		role: rng.pick(ROLES),
		level: rng.weighted(DEMO_LEVELS),
		place: rng.pick(DEMO_JOB_PLACES),
		employment: rng.weighted(DEMO_EMPLOYMENTS),
		payKind: payKindOf(rng, index),
		unparsedPay: rng.pick(DEMO_UNPARSED_PAY),
		visa: rng.pick(DEMO_VISA_OPTIONS),
		qualification: rng.chance(DEMO_PICK_RULE.QUALIFICATION_SHARE)
			? rng.pick(DEMO_QUALIFICATIONS)
			: null,
		seenAt,
		publishedAt: publishedAtOf(rng, seenAt),
		deadline: deadlineOf(rng, index, now),
		moderation: moderationOf(
			index,
			DEMO_PICK_RULE.HIDDEN,
			DEMO_MODERATION.HIDE,
		),
	};
};

export const projectPickOf = (
	rng: TDemoRandom,
	sourceId: TDemoSourceId,
	index: number,
	now: Date,
): TDemoProjectPick => {
	const seenAt = seenAtOf(rng, now);
	const anonymous = rng.chance(DEMO_VOLUME.ANONYMOUS_CLIENT_SHARE);
	const rating = roundTo(
		DEMO_PICK_RULE.RATING_MIN + rng.next() * DEMO_PICK_RULE.RATING_SPREAD,
		DEMO_PICK_RULE.RATING_STEP,
	);
	return {
		sourceId,
		externalId: externalIdOf(DEMO_EXTERNAL_PREFIX.PROJECT, index),
		client: anonymous ? null : rng.pick(DEMO_CLIENTS),
		brief: rng.pick(BRIEFS),
		place: rng.pick(DEMO_CLIENT_PLACES),
		seenAt,
		publishedAt: publishedAtOf(rng, seenAt),
		proposalDeadline: new Date(
			now.getTime() +
				rng.int(DEMO_PICK_RULE.PROPOSAL_MIN_MS, DEMO_PICK_RULE.PROPOSAL_MAX_MS),
		),
		rating: anonymous
			? null
			: Number(rating.toFixed(DEMO_PICK_RULE.RATING_DIGITS)),
		verified: rng.chance(DEMO_PICK_RULE.VERIFIED_SHARE),
		bids: rng.int(0, DEMO_PICK_RULE.BIDS_MAX),
		moderation: moderationOf(
			index,
			DEMO_PICK_RULE.CLOSED,
			DEMO_MODERATION.CLOSE,
		),
	};
};
