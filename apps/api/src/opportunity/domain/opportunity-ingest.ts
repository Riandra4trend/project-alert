import { Context, type Effect } from "effect";
import type { TOpportunityDraft } from "#/opportunity/domain/opportunity-draft.ts";
import type { EDatabase } from "#/shared/errors.ts";
import { REPO_TAG } from "#/shared/repo-tags.ts";
import type { TServiceId } from "#/shared/service-id.ts";

export type TIngestOutcome = {
	created: number;
	updated: number;
	unchanged: number;
	createdIds: readonly string[];
	matchableIds: readonly string[];
};

export type TOpportunityIngest = {
	upsertBatch: (
		drafts: readonly TOpportunityDraft[],
		seenAt: Date,
	) => Effect.Effect<TIngestOutcome, EDatabase>;
	knownSourceIds: (
		sourceId: string,
		sourceOpportunityIds: readonly string[],
	) => Effect.Effect<ReadonlySet<string>, EDatabase>;
};

export type TOpportunityIngestId = TServiceId<
	typeof REPO_TAG.OPPORTUNITY_INGEST
>;

export const OpportunityIngest = Context.Service<
	TOpportunityIngestId,
	TOpportunityIngest
>(REPO_TAG.OPPORTUNITY_INGEST);
