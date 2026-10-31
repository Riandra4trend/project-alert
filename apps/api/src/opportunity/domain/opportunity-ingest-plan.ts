import { OPPORTUNITY_STATUS, type TOpportunityStatus } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { match, P } from "ts-pattern";
import type { TOpportunityDraft } from "#/opportunity/domain/opportunity-draft.ts";
import type { TDraftFingerprint } from "#/opportunity/domain/opportunity-normalize.ts";
import { daysBefore } from "#/opportunity/domain/opportunity-time.ts";

export const DUPLICATE_WINDOW_DAYS = 30;
export const INGEST_CHUNK_SIZE = 100;

export const INGEST_ACTION = {
	CREATE: "create",
	TOUCH: "touch",
	UPDATE: "update",
} as const;

export type TFingerprintedDraft = {
	draft: TOpportunityDraft;
	fingerprint: TDraftFingerprint;
};

export type TExistingOpportunity = {
	id: string;
	sourceId: string;
	sourceOpportunityId: string;
	contentHash: string;
	status: TOpportunityStatus;
};

export type TCanonicalCandidate = {
	id: string;
	sourceId: string;
	dedupeKey: string;
	firstSeenAt: Date;
};

export type TIngestCreate = {
	action: typeof INGEST_ACTION.CREATE;
	id: string;
	duplicateOfId: string | null;
	matchable: boolean;
	item: TFingerprintedDraft;
};

export type TIngestTouch = { action: typeof INGEST_ACTION.TOUCH; id: string };

export type TIngestUpdate = {
	action: typeof INGEST_ACTION.UPDATE;
	id: string;
	statusChanged: boolean;
	item: TFingerprintedDraft;
};

export type TIngestStep = TIngestCreate | TIngestTouch | TIngestUpdate;

type TPlanState = {
	steps: readonly TIngestStep[];
	candidates: readonly TCanonicalCandidate[];
};

const MATCHABLE_STATUSES: readonly TOpportunityStatus[] = [
	OPPORTUNITY_STATUS.ACTIVE,
	OPPORTUNITY_STATUS.UNKNOWN,
];

export const sourceKeyOf = (
	sourceId: string,
	sourceOpportunityId: string,
): string => JSON.stringify([sourceId, sourceOpportunityId]);

export const duplicateTargetOf = (
	item: TFingerprintedDraft,
	candidates: readonly TCanonicalCandidate[],
	seenAt: Date,
): string | null => {
	const windowStart = daysBefore(seenAt, DUPLICATE_WINDOW_DAYS).getTime();
	const eligible = A.filter(
		candidates,
		(candidate): boolean =>
			item.fingerprint.organizationNormalized !== null &&
			candidate.dedupeKey === item.fingerprint.dedupeKey &&
			candidate.sourceId !== item.draft.sourceId &&
			candidate.firstSeenAt.getTime() >= windowStart,
	);
	const earliest = A.head(
		A.sortBy(eligible, (candidate): number => candidate.firstSeenAt.getTime()),
	);
	return earliest?.id ?? null;
};

export const changeStepOf = (
	existing: TExistingOpportunity,
	item: TFingerprintedDraft,
): TIngestTouch | TIngestUpdate =>
	existing.contentHash === item.fingerprint.contentHash
		? { action: INGEST_ACTION.TOUCH, id: existing.id }
		: {
				action: INGEST_ACTION.UPDATE,
				id: existing.id,
				statusChanged: existing.status !== item.draft.status,
				item,
			};

const createStepOf = (
	item: TFingerprintedDraft,
	candidates: readonly TCanonicalCandidate[],
	seenAt: Date,
	id: string,
): TIngestCreate => {
	const duplicateOfId = duplicateTargetOf(item, candidates, seenAt);
	return {
		action: INGEST_ACTION.CREATE,
		id,
		duplicateOfId,
		matchable:
			duplicateOfId === null &&
			A.includes(MATCHABLE_STATUSES, item.draft.status),
		item,
	};
};

const latestPerSource = (
	items: readonly TFingerprintedDraft[],
): readonly TFingerprintedDraft[] =>
	A.reverse(
		A.uniqBy(A.reverse(items), (item): string =>
			sourceKeyOf(item.draft.sourceId, item.draft.sourceOpportunityId),
		),
	);

const stateCreate = (
	state: TPlanState,
	item: TFingerprintedDraft,
	seenAt: Date,
	id: string,
): TPlanState => {
	const step = createStepOf(item, state.candidates, seenAt, id);
	const candidate: TCanonicalCandidate = {
		id: step.id,
		sourceId: item.draft.sourceId,
		dedupeKey: item.fingerprint.dedupeKey,
		firstSeenAt: seenAt,
	};
	return {
		steps: A.append(state.steps, step),
		candidates:
			step.duplicateOfId === null
				? A.append(state.candidates, candidate)
				: state.candidates,
	};
};

const stateAdvance = (
	state: TPlanState,
	item: TFingerprintedDraft,
	existing: ReadonlyMap<string, TExistingOpportunity>,
	seenAt: Date,
	idCreate: () => string,
): TPlanState =>
	match(
		existing.get(
			sourceKeyOf(item.draft.sourceId, item.draft.sourceOpportunityId),
		),
	)
		.with(
			P.nullish,
			(): TPlanState => stateCreate(state, item, seenAt, idCreate()),
		)
		.otherwise(
			(found): TPlanState => ({
				steps: A.append(state.steps, changeStepOf(found, item)),
				candidates: state.candidates,
			}),
		);

export const ingestPlan = (
	items: readonly TFingerprintedDraft[],
	existing: ReadonlyMap<string, TExistingOpportunity>,
	candidates: readonly TCanonicalCandidate[],
	seenAt: Date,
	idCreate: () => string,
): readonly TIngestStep[] =>
	A.reduce(
		latestPerSource(items),
		{ steps: [], candidates } as TPlanState,
		(state, item): TPlanState =>
			stateAdvance(state, item, existing, seenAt, idCreate),
	).steps;
