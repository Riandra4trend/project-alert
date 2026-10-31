import { BILLING_EVENT_STATUS, type TBillingProvider } from "@app/schemas";
import { Clock, Effect } from "effect";
import {
	billingEventApply,
	type TBillingApplyServices,
} from "#/subscription/application/billing-event-apply.ts";
import {
	BILLING_INGEST_DUPLICATE,
	BillingEventRepo,
	type TBillingEventRepoId,
	type TBillingIngestOutcome,
	type TBillingProviderEvent,
} from "#/subscription/domain/billing-event.ts";
import { ERROR_TAG } from "#/shared/error-tags.ts";
import type { EDatabase, EQueue } from "#/shared/errors.ts";

type TBillingRecordedOutcome = TBillingIngestOutcome & {
	status: Exclude<
		TBillingIngestOutcome["status"],
		typeof BILLING_INGEST_DUPLICATE
	>;
};

export const billingEventRecord = Effect.fn("billingEventRecord")(function* (
	provider: TBillingProvider,
	event: TBillingProviderEvent,
): Effect.fn.Return<
	TBillingIngestOutcome,
	EDatabase | EQueue,
	TBillingEventRepoId | TBillingApplyServices
> {
	const repo = yield* BillingEventRepo;

	const inserted = yield* repo.insertIfAbsent({
		provider,
		eventId: event.eventId,
		type: event.type,
		payload: event.payload,
	});
	if (inserted === null) {
		return { status: BILLING_INGEST_DUPLICATE, error: null };
	}

	const outcome = yield* billingEventApply(provider, event, inserted.id).pipe(
		Effect.map((status): TBillingRecordedOutcome => ({ status, error: null })),
		Effect.catchTag(
			[ERROR_TAG.CONFLICT, ERROR_TAG.NOT_FOUND, ERROR_TAG.BAD_REQUEST],
			(error): Effect.Effect<TBillingRecordedOutcome> =>
				Effect.succeed({
					status: BILLING_EVENT_STATUS.FAILED,
					error: error.message,
				}),
		),
	);

	const nowMs = yield* Clock.currentTimeMillis;
	yield* repo.mark(inserted.id, outcome.status, outcome.error, new Date(nowMs));

	return outcome;
});
