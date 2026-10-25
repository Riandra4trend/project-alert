import type {
	TOpportunityFilters,
	TOpportunitySaveInput,
	TSavedOpportunityListInput,
	TSavedSearchCreateInput,
} from "@app/schemas";
import { Context, type Effect } from "effect";
import type { TOpportunityRow } from "#/opportunity/domain/opportunity.ts";
import type { EDatabase } from "#/shared/errors.ts";
import type { TRowPage } from "#/shared/pagination.ts";
import { REPO_TAG } from "#/shared/repo-tags.ts";
import type { TServiceId } from "#/shared/service-id.ts";

export type TSavedRow = {
	opportunity: TOpportunityRow;
	note: string | null;
	savedAt: Date;
};

export type TSavedSearchRow = {
	id: string;
	userId: string;
	name: string;
	filters: TOpportunityFilters;
	createdAt: Date;
	updatedAt: Date;
};

export type TSavedOpportunityRepo = {
	list: (
		input: TSavedOpportunityListInput,
		userId: string,
	) => Effect.Effect<TRowPage<TSavedRow>, EDatabase>;
	find: (
		opportunityId: string,
		userId: string,
	) => Effect.Effect<TSavedRow | null, EDatabase>;
	count: (userId: string) => Effect.Effect<number, EDatabase>;
	isAvailable: (opportunityId: string) => Effect.Effect<boolean, EDatabase>;
	save: (
		input: TOpportunitySaveInput,
		userId: string,
	) => Effect.Effect<void, EDatabase>;
	remove: (
		opportunityId: string,
		userId: string,
	) => Effect.Effect<boolean, EDatabase>;
};

export type TSavedOpportunityRepoId = TServiceId<
	typeof REPO_TAG.SAVED_OPPORTUNITY
>;

export const SavedOpportunityRepo = Context.Service<
	TSavedOpportunityRepoId,
	TSavedOpportunityRepo
>(REPO_TAG.SAVED_OPPORTUNITY);

export type TSavedSearchRepo = {
	list: (
		userId: string,
	) => Effect.Effect<readonly TSavedSearchRow[], EDatabase>;
	count: (userId: string) => Effect.Effect<number, EDatabase>;
	create: (
		input: TSavedSearchCreateInput,
		userId: string,
	) => Effect.Effect<TSavedSearchRow, EDatabase>;
	remove: (id: string, userId: string) => Effect.Effect<boolean, EDatabase>;
};

export type TSavedSearchRepoId = TServiceId<typeof REPO_TAG.SAVED_SEARCH>;

export const SavedSearchRepo = Context.Service<
	TSavedSearchRepoId,
	TSavedSearchRepo
>(REPO_TAG.SAVED_SEARCH);
