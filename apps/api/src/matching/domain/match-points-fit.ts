import {
	CATEGORY_LABEL,
	FRESHNESS_LABEL,
	REGION_LABEL,
	REMOTE_TYPE_LABEL,
	SENIORITY_LABEL,
} from "@app/messages";
import {
	COUNTRY_NAME,
	ELIGIBILITY_SCOPE,
	FRESHNESS,
	MATCH_REASON_KIND,
	MATCH_REASON_VALUES_MAX,
	REMOTE_TYPE,
	SENIORITY,
	type TMatchReason,
	type TSeniority,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { match, P } from "ts-pattern";
import {
	countriesOf,
	coversWorldwide,
} from "#/matching/domain/match-places.ts";
import type {
	TMatchOpportunity,
	TMatchProfile,
} from "#/matching/domain/match-subject.ts";
import { labelOf } from "#/matching/domain/match-text.ts";
import {
	MATCH_TUNING,
	MATCH_WEIGHTS,
} from "#/matching/domain/match-weights.ts";

const NO_POINTS = 0;
const NOT_RANKED = -1;
const ADJACENT_DISTANCE = 1;

const SENIORITY_ORDER: readonly TSeniority[] = [
	SENIORITY.INTERN,
	SENIORITY.JUNIOR,
	SENIORITY.MID,
	SENIORITY.SENIOR,
	SENIORITY.LEAD,
	SENIORITY.EXECUTIVE,
];

const COUNTRY_NAMES: Readonly<Record<string, string>> = COUNTRY_NAME;

export const categoryPointsOf = (
	profile: TMatchProfile,
	opportunity: TMatchOpportunity,
): TMatchReason => {
	const category = opportunity.category;
	const preferred: readonly string[] = profile.preferences.categories;
	const matched = category !== null && A.includes(preferred, category);
	return {
		kind: MATCH_REASON_KIND.CATEGORY,
		values: matched ? [labelOf(CATEGORY_LABEL, category)] : [],
		points: matched ? MATCH_WEIGHTS.CATEGORY : NO_POINTS,
	};
};

const seniorityPoints = (
	wanted: TSeniority | null,
	offered: TSeniority,
): number => {
	const distance = Math.abs(
		SENIORITY_ORDER.indexOf(offered) -
			SENIORITY_ORDER.indexOf(wanted ?? offered),
	);
	return match({ wanted, offered, distance })
		.with({ wanted: P.union(null, SENIORITY.UNKNOWN) }, (): number => NO_POINTS)
		.with(
			{ offered: SENIORITY.UNKNOWN },
			(): number => MATCH_TUNING.UNKNOWN_SENIORITY_POINTS,
		)
		.with({ distance: 0 }, (): number => MATCH_WEIGHTS.SENIORITY)
		.with({ distance: ADJACENT_DISTANCE }, (): number =>
			Math.round(
				MATCH_WEIGHTS.SENIORITY * MATCH_TUNING.ADJACENT_SENIORITY_FACTOR,
			),
		)
		.otherwise((): number => NO_POINTS);
};

export const seniorityPointsOf = (
	profile: TMatchProfile,
	opportunity: TMatchOpportunity,
): TMatchReason => {
	const points = seniorityPoints(profile.seniority, opportunity.seniority);
	const ranked = SENIORITY_ORDER.indexOf(opportunity.seniority) !== NOT_RANKED;
	return {
		kind: MATCH_REASON_KIND.SENIORITY,
		values:
			points > NO_POINTS && ranked
				? [SENIORITY_LABEL[opportunity.seniority]]
				: [],
		points,
	};
};

export const remotePointsOf = (
	profile: TMatchProfile,
	opportunity: TMatchOpportunity,
): TMatchReason => {
	const preference = profile.preferences.remotePreference;
	const matched =
		preference !== null &&
		preference !== REMOTE_TYPE.UNKNOWN &&
		preference === opportunity.remoteType;
	return {
		kind: MATCH_REASON_KIND.REMOTE,
		values: matched ? [REMOTE_TYPE_LABEL[opportunity.remoteType]] : [],
		points: matched ? MATCH_TUNING.REMOTE_POINTS : NO_POINTS,
	};
};

const worldwideRemote = (opportunity: TMatchOpportunity): boolean =>
	opportunity.remoteType === REMOTE_TYPE.REMOTE &&
	(opportunity.eligibilityScope === ELIGIBILITY_SCOPE.WORLDWIDE ||
		coversWorldwide(opportunity.eligibleRegions));

const placeValues = (
	profile: TMatchProfile,
	opportunity: TMatchOpportunity,
): readonly string[] => {
	const wanted = countriesOf(
		profile.preferences.preferredCountries,
		profile.preferences.preferredRegions,
	);
	const offered = countriesOf(
		[...opportunity.countries, ...opportunity.eligibleCountries],
		opportunity.eligibleRegions,
	);
	const shared = A.intersection(offered, wanted);
	return match({
		shares: A.isNotEmpty(shared),
		stated:
			A.isNotEmpty(wanted) ||
			coversWorldwide(profile.preferences.preferredRegions),
		worldwide: worldwideRemote(opportunity),
	})
		.with({ shares: true }, (): readonly string[] =>
			A.map(shared, (country): string => labelOf(COUNTRY_NAMES, country)),
		)
		.with({ stated: true, worldwide: true }, (): readonly string[] => [
			REGION_LABEL.worldwide,
		])
		.otherwise((): readonly string[] => []);
};

export const placePointsOf = (
	profile: TMatchProfile,
	opportunity: TMatchOpportunity,
): TMatchReason => {
	const values = placeValues(profile, opportunity);
	return {
		kind: MATCH_REASON_KIND.LOCATION,
		values: [...A.take(values, MATCH_REASON_VALUES_MAX)],
		points: A.isEmpty(values) ? NO_POINTS : MATCH_TUNING.PLACE_POINTS,
	};
};

export const freshnessPointsOf = (
	opportunity: TMatchOpportunity,
	now: Date,
): TMatchReason => {
	const ageMs = match(opportunity.publishedAt)
		.with(null, (): number => MATCH_TUNING.FRESHNESS_WINDOW_MS)
		.otherwise((publishedAt): number =>
			Math.max(0, now.getTime() - publishedAt.getTime()),
		);
	const remaining = Math.max(0, 1 - ageMs / MATCH_TUNING.FRESHNESS_WINDOW_MS);
	const points = Math.round(MATCH_WEIGHTS.FRESHNESS * remaining);
	const freshness =
		ageMs < MATCH_TUNING.NEW_WINDOW_MS ? FRESHNESS.NEW : FRESHNESS.RECENT;
	return {
		kind: MATCH_REASON_KIND.FRESHNESS,
		values: points > NO_POINTS ? [FRESHNESS_LABEL[freshness]] : [],
		points,
	};
};
