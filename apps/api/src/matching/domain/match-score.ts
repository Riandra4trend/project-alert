import { MATCH_SCORE_MAX, type TMatchReason } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { matchRejectionOf } from "#/matching/domain/match-constraints.ts";
import {
	categoryPointsOf,
	freshnessPointsOf,
	placePointsOf,
	remotePointsOf,
	seniorityPointsOf,
} from "#/matching/domain/match-points-fit.ts";
import { compensationPointsOf } from "#/matching/domain/match-points-pay.ts";
import {
	keywordPointsOf,
	skillPointsOf,
} from "#/matching/domain/match-points-text.ts";
import {
	MATCH_REJECTION,
	type TMatchOpportunity,
	type TMatchProfile,
	type TMatchRejection,
	type TMatchScore,
} from "#/matching/domain/match-subject.ts";

const REJECTED_SCORE = 0;

const rejected = (rejection: TMatchRejection): TMatchScore => ({
	eligible: false,
	rejection,
	score: REJECTED_SCORE,
	reasons: [],
	missingSkills: [],
});

const scored = (
	profile: TMatchProfile,
	opportunity: TMatchOpportunity,
	now: Date,
): TMatchScore => {
	const skills = skillPointsOf(profile, opportunity);
	const components: readonly TMatchReason[] = [
		skills.reason,
		keywordPointsOf(profile, opportunity),
		categoryPointsOf(profile, opportunity),
		seniorityPointsOf(profile, opportunity),
		remotePointsOf(profile, opportunity),
		placePointsOf(profile, opportunity),
		compensationPointsOf(profile, opportunity),
		freshnessPointsOf(opportunity, now),
	];
	const score = Math.min(
		MATCH_SCORE_MAX,
		A.reduce(components, 0, (total, reason): number => total + reason.points),
	);
	const reasons = A.sort(
		A.filter(components, (reason): boolean => reason.points > 0),
		(left, right): number => right.points - left.points,
	);
	const eligible = score >= profile.matchThreshold;
	return {
		eligible,
		...(eligible ? {} : { rejection: MATCH_REJECTION.BELOW_THRESHOLD }),
		score,
		reasons,
		missingSkills: skills.missingSkills,
	};
};

export const matchScore = (
	profile: TMatchProfile,
	opportunity: TMatchOpportunity,
	now: Date,
): TMatchScore => {
	const rejection = matchRejectionOf(profile, opportunity);
	return rejection === undefined
		? scored(profile, opportunity, now)
		: rejected(rejection);
};
