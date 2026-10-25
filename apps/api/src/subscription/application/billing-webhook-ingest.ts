import { SUBSCRIPTION_MESSAGE } from "@app/messages";
import { Clock, Effect } from "effect";
import type { TBillingApplyServices } from "#/subscription/application/billing-event-apply.ts";
import { billingEventRecord } from "#/subscription/application/billing-event-record.ts";
import type {
	TBillingEventRepoId,
	TBillingIngestOutcome,
} from "#/subscription/domain/billing-event.ts";
import {
	BillingProviders,
	type TBillingProvidersId,
} from "#/subscription/domain/billing-provider.ts";
import type { TDbServiceId } from "#/platform/db/db-service.ts";
import { transactional } from "#/platform/db/transaction.ts";
import {
	EBadRequest,
	type EDatabase,
	ENotFound,
	type EQueue,
} from "#/shared/errors.ts";

export type TBillingIngestServices =
	| TBillingProvidersId
	| TBillingEventRepoId
	| TBillingApplyServices
	| TDbServiceId;

export const billingWebhookIngest = Effect.fn("billingWebhookIngest")(
	function* (
		providerCode: string,
		rawBody: string,
		signature: string | null,
	): Effect.fn.Return<
		TBillingIngestOutcome,
		EDatabase | EQueue | ENotFound | EBadRequest,
		TBillingIngestServices
	> {
		const providers = yield* BillingProviders;

		const provider = providers.providerOf(providerCode);
		if (provider === null) {
			return yield* new ENotFound({
				message: SUBSCRIPTION_MESSAGE.BILLING_PROVIDER_UNKNOWN,
			});
		}

		const nowMs = yield* Clock.currentTimeMillis;
		if (!provider.verifyWebhook(rawBody, signature, nowMs)) {
			return yield* new EBadRequest({
				message: SUBSCRIPTION_MESSAGE.BILLING_SIGNATURE_INVALID,
			});
		}

		const event = provider.parseEvent(rawBody);
		if (event === null) {
			return yield* new EBadRequest({
				message: SUBSCRIPTION_MESSAGE.BILLING_EVENT_UNREADABLE,
			});
		}

		return yield* transactional(billingEventRecord(provider.code, event));
	},
);
