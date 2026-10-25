import { SUBSCRIPTION_MESSAGE } from "@app/messages";
import {
	BILLING_EVENT_STATUS,
	BILLING_EVENT_TYPE,
	CHECKOUT_OUTCOME,
	CHECKOUT_STATUS,
	type TCheckoutCompleteInput,
	type TSubscriptionSummary,
} from "@app/schemas";
import { Clock, Effect } from "effect";
import { subscriptionSummaryGet } from "#/subscription/application/subscription-summary.ts";
import {
	billingWebhookIngest,
	type TBillingIngestServices,
} from "#/subscription/application/billing-webhook-ingest.ts";
import { BillingProviders } from "#/subscription/domain/billing-provider.ts";
import { CheckoutSessionRepo } from "#/subscription/domain/checkout-session.ts";
import {
	type EBadRequest,
	EConflict,
	type EDatabase,
	EForbidden,
	ENotFound,
	type EQueue,
} from "#/shared/errors.ts";

export const checkoutComplete = Effect.fn("checkoutComplete")(function* (
	input: TCheckoutCompleteInput,
	userId: string,
): Effect.fn.Return<
	TSubscriptionSummary,
	EDatabase | EQueue | EForbidden | ENotFound | EConflict | EBadRequest,
	TBillingIngestServices
> {
	const providers = yield* BillingProviders;
	const checkoutRepo = yield* CheckoutSessionRepo;

	const provider = providers.checkoutProvider;
	if (provider === null || provider.simulateEvent === null) {
		return yield* new EForbidden({
			message: SUBSCRIPTION_MESSAGE.BILLING_NOT_CONFIGURED,
		});
	}

	const session = yield* checkoutRepo.findById(input.sessionId);
	if (session === null || session.userId !== userId) {
		return yield* new ENotFound({
			message: SUBSCRIPTION_MESSAGE.CHECKOUT_NOT_FOUND,
		});
	}
	if (session.status !== CHECKOUT_STATUS.OPEN) {
		return yield* new EConflict({
			message: SUBSCRIPTION_MESSAGE.CHECKOUT_CLOSED,
		});
	}

	const nowMs = yield* Clock.currentTimeMillis;
	if (session.expiresAt.getTime() <= nowMs) {
		yield* checkoutRepo.markStatus(session.id, CHECKOUT_STATUS.EXPIRED, null);
		return yield* new EConflict({
			message: SUBSCRIPTION_MESSAGE.CHECKOUT_EXPIRED,
		});
	}

	const signed = provider.simulateEvent(
		{
			type:
				input.outcome === CHECKOUT_OUTCOME.SUCCEEDED
					? BILLING_EVENT_TYPE.CHECKOUT_COMPLETED
					: BILLING_EVENT_TYPE.CHECKOUT_FAILED,
			userId,
			planCode: session.planCode,
			checkoutSessionId: session.id,
		},
		nowMs,
	);
	const outcome = yield* billingWebhookIngest(
		provider.code,
		signed.body,
		signed.signature,
	);
	if (outcome.status === BILLING_EVENT_STATUS.FAILED) {
		return yield* new EConflict({
			message: outcome.error ?? SUBSCRIPTION_MESSAGE.BILLING_TRANSITION_ILLEGAL,
		});
	}

	return yield* subscriptionSummaryGet(userId);
});
