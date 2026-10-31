import { SUBSCRIPTION_MESSAGE } from "@app/messages";
import type { TBillingProvider } from "@app/schemas";
import { Effect } from "effect";
import type { TBillingProviderEvent } from "#/subscription/domain/billing-event.ts";
import {
	CheckoutSessionRepo,
	type TCheckoutSessionRepoId,
	type TCheckoutSessionRow,
} from "#/subscription/domain/checkout-session.ts";
import { EBadRequest, type EDatabase, ENotFound } from "#/shared/errors.ts";
import { ROW_LOCK } from "#/shared/row-lock.ts";

export const billingCheckoutSessionFor = Effect.fn("billingCheckoutSessionFor")(
	function* (
		provider: TBillingProvider,
		event: TBillingProviderEvent,
	): Effect.fn.Return<
		TCheckoutSessionRow,
		EDatabase | EBadRequest | ENotFound,
		TCheckoutSessionRepoId
	> {
		const checkoutRepo = yield* CheckoutSessionRepo;

		if (event.checkoutSessionId === null) {
			return yield* new EBadRequest({
				message: SUBSCRIPTION_MESSAGE.BILLING_EVENT_MISMATCH,
			});
		}

		const session = yield* checkoutRepo.findById(
			event.checkoutSessionId,
			ROW_LOCK.UPDATE,
		);
		if (session === null) {
			return yield* new ENotFound({
				message: SUBSCRIPTION_MESSAGE.CHECKOUT_NOT_FOUND,
			});
		}
		if (
			session.userId !== event.userId ||
			session.planCode !== event.planCode ||
			session.provider !== provider
		) {
			return yield* new EBadRequest({
				message: SUBSCRIPTION_MESSAGE.BILLING_EVENT_MISMATCH,
			});
		}

		return session;
	},
);
