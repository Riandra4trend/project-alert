import { A } from "@mobily/ts-belt";
import type { TIngestOutcome } from "#/opportunity/domain/opportunity-ingest.ts";
import {
	INGEST_ACTION,
	type TIngestCreate,
	type TIngestStep,
} from "#/opportunity/domain/opportunity-ingest-plan.ts";

export const INGEST_OUTCOME_EMPTY: TIngestOutcome = {
	created: 0,
	updated: 0,
	unchanged: 0,
	createdIds: [],
	matchableIds: [],
};

export const ingestOutcomeOf = (
	steps: readonly TIngestStep[],
): TIngestOutcome => {
	const creates = A.filter(
		steps,
		(step): boolean => step.action === INGEST_ACTION.CREATE,
	) as readonly TIngestCreate[];
	return {
		created: creates.length,
		updated: A.filter(
			steps,
			(step): boolean => step.action === INGEST_ACTION.UPDATE,
		).length,
		unchanged: A.filter(
			steps,
			(step): boolean => step.action === INGEST_ACTION.TOUCH,
		).length,
		createdIds: A.map(creates, (step): string => step.id),
		matchableIds: A.map(
			A.filter(creates, (step): boolean => step.matchable),
			(step): string => step.id,
		),
	};
};

export const ingestOutcomesMerge = (
	outcomes: readonly TIngestOutcome[],
): TIngestOutcome =>
	A.reduce(
		outcomes,
		INGEST_OUTCOME_EMPTY,
		(total, next): TIngestOutcome => ({
			created: total.created + next.created,
			updated: total.updated + next.updated,
			unchanged: total.unchanged + next.unchanged,
			createdIds: A.concat(total.createdIds, next.createdIds),
			matchableIds: A.concat(total.matchableIds, next.matchableIds),
		}),
	);
