import { A } from "@mobily/ts-belt";
import { isMatchCandidate } from "#/matching/domain/match-candidates.ts";
import type { TMatchInsert } from "#/matching/domain/match-repository.ts";
import { matchScore } from "#/matching/domain/match-score.ts";
import type {
	TMatchOpportunity,
	TMatchProfile,
} from "#/matching/domain/match-subject.ts";
import { SCORING_VERSION } from "#/matching/domain/match-weights.ts";

const insertFor = (
	profile: TMatchProfile,
	opportunity: TMatchOpportunity,
	now: Date,
): TMatchInsert | undefined => {
	const result = isMatchCandidate(profile, opportunity)
		? matchScore(profile, opportunity, now)
		: undefined;
	return result?.eligible
		? {
				userId: profile.userId,
				opportunityId: opportunity.id,
				score: result.score,
				reasons: result.reasons,
				missingSkills: result.missingSkills,
				scoringVersion: SCORING_VERSION,
			}
		: undefined;
};

export const matchInsertsFor = (
	opportunities: readonly TMatchOpportunity[],
	profiles: readonly TMatchProfile[],
	now: Date,
): readonly TMatchInsert[] =>
	A.flat(
		A.map(opportunities, (opportunity): readonly TMatchInsert[] =>
			A.filterMap(profiles, (profile): TMatchInsert | undefined =>
				insertFor(profile, opportunity, now),
			),
		),
	);
