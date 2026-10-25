import { randomUUID } from "node:crypto";
import { SUBSCRIPTION_MESSAGE } from "@app/messages";
import type { TCheckoutCreateInput, TCheckoutSession } from "@app/schemas";
import { Clock, Effect } from "effect";
import {
	BillingProviders,
	type TBillingProvidersId,
} from "#/subscription/domain/billing-provider.ts";
import {
	CHECKOUT_SESSION_TTL_MS,
	CheckoutSessionRepo,
	type TCheckoutSessionRepoId,
} from "#/subscription/domain/checkout-session.ts";
import { PlanRepo, type TPlanRepoId } from "#/subscription/domain/plan.ts";
import { planIsPaid } from "#/subscription/domain/plan-catalog.ts";
import {
	EBadRequest,
	type EDatabase,
	EForbidden,
	ENotFound,
} from "#/shared/errors.ts";

export const checkoutCreate = Effect.fn("checkoutCreate")(function* (
	input: TCheckoutCreateInput,
	userId: string,
): Effect.fn.Return<
	TCheckoutSession,
	EDatabase | EForbidden | ENotFound | EBadRequest,
	TBillingProvidersId | TPlanRepoId | TCheckoutSessionRepoId
> {
	const providers = yield* BillingProviders;
	const planRepo = yield* PlanRepo;
	const checkoutRepo = yield* CheckoutSessionRepo;

	const provider = providers.checkoutProvider;
	if (provider === null) {
		return yield* new EForbidden({
			message: SUBSCRIPTION_MESSAGE.BILLING_NOT_CONFIGURED,
		});
	}

	const plan = yield* planRepo.findByCode(input.planCode);
	if (plan === null) {
		return yield* new ENotFound({
			message: SUBSCRIPTION_MESSAGE.PLAN_NOT_FOUND,
		});
	}
	if (!plan.active || !planIsPaid(plan)) {
		return yield* new EBadRequest({
			message: SUBSCRIPTION_MESSAGE.PLAN_NOT_PURCHASABLE,
		});
	}

	const nowMs = yield* Clock.currentTimeMillis;
	const sessionId = randomUUID();
	const checkout = provider.createCheckout({
		sessionId,
		userId,
		planCode: plan.code,
	});

	yield* checkoutRepo.create({
		id: sessionId,
		userId,
		planCode: plan.code,
		provider: provider.code,
		providerSessionId: checkout.providerSessionId,
		expiresAt: new Date(nowMs + CHECKOUT_SESSION_TTL_MS),
	});

	return {
		sessionId,
		checkoutUrl: checkout.checkoutUrl,
		provider: provider.code,
	};
});
