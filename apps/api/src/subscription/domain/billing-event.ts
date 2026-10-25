import type {
	BILLING_EVENT_STATUS,
	TBillingEventStatus,
	TBillingEventType,
	TBillingProvider,
} from "@app/schemas";
import { Context, type Effect } from "effect";
import type { EDatabase } from "#/shared/errors.ts";
import { REPO_TAG } from "#/shared/repo-tags.ts";
import type { TServiceId } from "#/shared/service-id.ts";

export type TBillingProviderEvent = {
	eventId: string;
	type: TBillingEventType;
	occurredAt: Date;
	userId: string;
	planCode: string;
	checkoutSessionId: string | null;
	payload: Record<string, unknown>;
};

export type TBillingEventDraft = {
	provider: TBillingProvider;
	eventId: string;
	type: TBillingEventType;
	payload: Record<string, unknown>;
};

export type TBillingEventRow = TBillingEventDraft & {
	id: string;
	status: TBillingEventStatus;
	error: string | null;
	receivedAt: Date;
	processedAt: Date | null;
};

export const BILLING_INGEST_DUPLICATE = "duplicate";

export type TBillingApplyStatus =
	| typeof BILLING_EVENT_STATUS.PROCESSED
	| typeof BILLING_EVENT_STATUS.IGNORED;

export type TBillingIngestOutcome = {
	status:
		| TBillingApplyStatus
		| typeof BILLING_EVENT_STATUS.FAILED
		| typeof BILLING_INGEST_DUPLICATE;
	error: string | null;
};
export type TBillingEventRepo = {
	insertIfAbsent: (
		draft: TBillingEventDraft,
	) => Effect.Effect<TBillingEventRow | null, EDatabase>;
	mark: (
		id: string,
		status: TBillingEventStatus,
		error: string | null,
		processedAt: Date,
	) => Effect.Effect<void, EDatabase>;
};

export type TBillingEventRepoId = TServiceId<typeof REPO_TAG.BILLING_EVENT>;

export const BillingEventRepo = Context.Service<
	TBillingEventRepoId,
	TBillingEventRepo
>(REPO_TAG.BILLING_EVENT);
