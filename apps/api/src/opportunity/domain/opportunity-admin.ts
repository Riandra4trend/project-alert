import type {
	TOpportunityAdminListInput,
	TOpportunityStats,
	TOpportunityStatus,
} from "@app/schemas";
import { Context, type Effect } from "effect";
import type { TOpportunityRow } from "#/opportunity/domain/opportunity.ts";
import type { EDatabase } from "#/shared/errors.ts";
import type { TRowPage } from "#/shared/pagination.ts";
import { REPO_TAG } from "#/shared/repo-tags.ts";
import type { TServiceId } from "#/shared/service-id.ts";

export type TModerationPatch = {
	hiddenAt?: Date | null;
	status?: TOpportunityStatus;
	statusChangedAt?: Date;
	duplicateOfId?: null;
};

export type TOpportunityAdminRepo = {
	list: (
		input: TOpportunityAdminListInput,
		viewerId: string,
	) => Effect.Effect<TRowPage<TOpportunityRow>, EDatabase>;
	findById: (
		id: string,
		viewerId: string,
	) => Effect.Effect<TOpportunityRow | null, EDatabase>;
	update: (
		id: string,
		patch: TModerationPatch,
	) => Effect.Effect<void, EDatabase>;
	stats: (now: Date) => Effect.Effect<TOpportunityStats, EDatabase>;
};

export type TOpportunityAdminRepoId = TServiceId<
	typeof REPO_TAG.OPPORTUNITY_ADMIN
>;

export const OpportunityAdminRepo = Context.Service<
	TOpportunityAdminRepoId,
	TOpportunityAdminRepo
>(REPO_TAG.OPPORTUNITY_ADMIN);
