import { SUBSCRIPTION_MESSAGE } from "@app/messages";
import {
	BILLING_PROVIDER,
	PLAN_CODE,
	type TCheckoutSession,
} from "@app/schemas";
import { Effect, Layer } from "effect";
import { describe, expect, it, vi } from "vitest";
import { checkoutCreate } from "#/subscription/application/checkout-create.ts";
import {
	memoryStoreOf,
	subscriptionTestLayer,
	USER_ID,
} from "#/subscription/application/subscription-fakes.test-support.ts";
import {
	BillingProviders,
	type TBillingProviderAdapter,
	type TProviderCheckout,
} from "#/subscription/domain/billing-provider.ts";
import {
	CHECKOUT_SESSION_TTL_MS,
	CheckoutSessionRepo,
	type TCheckoutSessionRow,
} from "#/subscription/domain/checkout-session.ts";
import { EBadRequest, EForbidden } from "#/shared/errors.ts";

const CHECKOUT_URL = "http://web.test/app/billing/checkout";

const adapter: TBillingProviderAdapter = {
	code: BILLING_PROVIDER.DEVELOPMENT,
	createCheckout: (request): TProviderCheckout => ({
		checkoutUrl: `${CHECKOUT_URL}?session=${request.sessionId}`,
		providerSessionId: request.sessionId,
	}),
	verifyWebhook: (): boolean => false,
	parseEvent: (): null => null,
	simulateEvent: null,
};

const harness = (checkoutProvider: TBillingProviderAdapter | null) => {
	const create = vi.fn((draft) =>
		Effect.succeed(draft as unknown as TCheckoutSessionRow),
	);
	const layer = Layer.mergeAll(
		subscriptionTestLayer(memoryStoreOf()),
		Layer.succeed(
			BillingProviders,
			BillingProviders.of({
				defaultCode: BILLING_PROVIDER.DEVELOPMENT,
				checkoutProvider,
				providerOf: (): null => null,
			}),
		),
		Layer.succeed(
			CheckoutSessionRepo,
			CheckoutSessionRepo.of({
				create,
				findById: vi.fn(),
				markStatus: vi.fn(),
			}),
		),
	);
	return { create, layer };
};

describe("checkoutCreate", () => {
	it("refuses checkout when billing is not configured, as in production", async (): Promise<void> => {
		const { create, layer } = harness(null);

		const error = await Effect.runPromise(
			checkoutCreate({ planCode: PLAN_CODE.PRO }, USER_ID).pipe(
				Effect.provide(layer),
				Effect.flip,
			),
		);

		expect(error).toBeInstanceOf(EForbidden);
		expect((error as EForbidden).message).toBe(
			SUBSCRIPTION_MESSAGE.BILLING_NOT_CONFIGURED,
		);
		expect(create).not.toHaveBeenCalled();
	});

	it("creates a one hour session and returns the provider checkout url", async (): Promise<void> => {
		const { create, layer } = harness(adapter);
		const before = Date.now();

		const session: TCheckoutSession = await Effect.runPromise(
			checkoutCreate({ planCode: PLAN_CODE.PRO_ANNUAL }, USER_ID).pipe(
				Effect.provide(layer),
			),
		);

		expect(session.provider).toBe(BILLING_PROVIDER.DEVELOPMENT);
		expect(session.checkoutUrl).toBe(
			`${CHECKOUT_URL}?session=${session.sessionId}`,
		);
		const draft = create.mock.calls[0]?.[0];
		expect(draft).toEqual(
			expect.objectContaining({
				id: session.sessionId,
				userId: USER_ID,
				planCode: PLAN_CODE.PRO_ANNUAL,
			}),
		);
		expect(draft.expiresAt.getTime()).toBeGreaterThanOrEqual(
			before + CHECKOUT_SESSION_TTL_MS,
		);
	});

	it("refuses to sell the free plan", async (): Promise<void> => {
		const { layer } = harness(adapter);

		const error = await Effect.runPromise(
			checkoutCreate({ planCode: PLAN_CODE.FREE }, USER_ID).pipe(
				Effect.provide(layer),
				Effect.flip,
			),
		);

		expect(error).toBeInstanceOf(EBadRequest);
	});
});
