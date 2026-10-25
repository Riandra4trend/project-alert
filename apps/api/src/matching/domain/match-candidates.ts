import { A } from "@mobily/ts-belt";
import { Context, type Effect } from "effect";
import type {
	TMatchOpportunity,
	TMatchProfile,
} from "#/matching/domain/match-subject.ts";
import type { EDatabase } from "#/shared/errors.ts";
import { REPO_TAG } from "#/shared/repo-tags.ts";
import type { TServiceId } from "#/shared/service-id.ts";

export type TMatchRecentPage = {
	since: Date;
	afterId: string | null;
	limit: number;
};

export type TMatchCandidateRepo = {
	opportunitiesByIds: (
		ids: readonly string[],
	) => Effect.Effect<readonly TMatchOpportunity[], EDatabase>;
	profilesFor: (
		opportunities: readonly TMatchOpportunity[],
	) => Effect.Effect<readonly TMatchProfile[], EDatabase>;
	pendingIds: (
		updatedBefore: Date,
		limit: number,
	) => Effect.Effect<readonly string[], EDatabase>;
	profileOf: (userId: string) => Effect.Effect<TMatchProfile | null, EDatabase>;
	recentFor: (
		profile: TMatchProfile,
		page: TMatchRecentPage,
	) => Effect.Effect<readonly TMatchOpportunity[], EDatabase>;
};

export type TMatchCandidateRepoId = TServiceId<
	typeof REPO_TAG.MATCH_CANDIDATES
>;

export const MatchCandidateRepo = Context.Service<
	TMatchCandidateRepoId,
	TMatchCandidateRepo
>(REPO_TAG.MATCH_CANDIDATES);

export const isMatchCandidate = (
	profile: TMatchProfile,
	opportunity: TMatchOpportunity,
): boolean =>
	A.includes(profile.opportunityTypes, opportunity.type) &&
	(A.isNotEmpty(profile.preferences.keywords) ||
		A.some(opportunity.skills, (skill): boolean =>
			A.includes(profile.skills as readonly string[], skill),
		));
