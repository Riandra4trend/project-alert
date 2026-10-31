import {
	BILLING_EVENT_STATUS,
	BILLING_PROVIDER,
	CHECKOUT_STATUS,
	PLAN_CODE,
	type TBillingEventStatus,
	type TBillingEventType,
} from "@app/schemas";
import { Effect, Layer } from "effect";
import { match } from "ts-pattern";
import {
	daysFromNow,
	NOW_MS,
	subscriptionTestLayer,
	type TMemoryStore,
	type TSubscriptionTestServices,
	USER_ID,
} from "#/subscription/application/subscription-fakes.test-support.ts";
import {
	BillingEventRepo,
	type TBillingEventRepoId,
	type TBillingEventRow,
	type TBillingProviderEvent,
} from "#/subscription/domain/billing-event.ts";
import {
	BillingProviders,
	type TBillingProviderAdapter,
	type TBillingProvidersId,
	type TProviderCheckout,
} from "#/subscription/domain/billing-provider.ts";
import {
	billingSignatureHeaderOf,
	billingSignatureVerify,
	unixSecondsOf,
} from "#/subscription/domain/billing-signature.ts";
import {
	CheckoutSessionRepo,
	type TCheckoutSessionRepoId,
	type TCheckoutSessionRow,
} from "#/subscription/domain/checkout-session.ts";
import type { TDb } from "#/platform/db/client.ts";
import { DbService, type TDbServiceId } from "#/platform/db/db-service.ts";

export const SECRET = "test-webhook-secret-with-enough-length-0001";
export const SESSION_ID = "33333333-3333-4333-8333-333333333333";

const adapter: TBillingProviderAdapter = {
	code: BILLING_PROVIDER.DEVELOPMENT,
	createCheckout: (): TProviderCheckout => ({
		checkoutUrl: SESSION_ID,
		providerSessionId: SESSION_ID,
	}),
	verifyWebhook: (rawBody, signature, nowMs): boolean =>
		billingSignatureVerify(signature, rawBody, SECRET, nowMs),
	parseEvent: (rawBody): TBillingProviderEvent => {
		const payload = JSON.parse(rawBody);
		return {
			eventId: payload.id,
			type: payload.type,
			occurredAt: new Date(NOW_MS),
			userId: payload.userId,
			planCode: payload.planCode,
			checkoutSessionId: payload.checkoutSessionId,
			payload,
		};
	},
	simulateEvent: null,
};

const dbFake = {
	transaction: async <A>(run: (tx: TDb) => Promise<A>): Promise<A> =>
		run(dbFake),
} as unknown as TDb;

export type TBillingStore = {
	events: Map<string, { status: TBillingEventStatus; error: string | null }>;
	session: TCheckoutSessionRow;
};

export const billingStoreOf = (): TBillingStore => ({
	events: new Map(),
	session: {
		id: SESSION_ID,
		userId: USER_ID,
		planCode: PLAN_CODE.PRO,
		provider: BILLING_PROVIDER.DEVELOPMENT,
		providerSessionId: SESSION_ID,
		status: CHECKOUT_STATUS.OPEN,
		expiresAt: daysFromNow(1),
		completedAt: null,
		createdAt: new Date(NOW_MS),
	},
});

const billingEventRowOf = (
	billing: TBillingStore,
	draft: Omit<
		TBillingEventRow,
		"id" | "status" | "error" | "receivedAt" | "processedAt"
	>,
): TBillingEventRow => {
	billing.events.set(draft.eventId, {
		status: BILLING_EVENT_STATUS.RECEIVED,
		error: null,
	});
	return {
		...draft,
		id: draft.eventId,
		status: BILLING_EVENT_STATUS.RECEIVED,
		error: null,
		receivedAt: new Date(NOW_MS),
		processedAt: null,
	};
};

export const billingTestLayer = (
	store: TMemoryStore,
	billing: TBillingStore,
): Layer.Layer<
	| TSubscriptionTestServices
	| TDbServiceId
	| TBillingProvidersId
	| TBillingEventRepoId
	| TCheckoutSessionRepoId
> =>
	Layer.mergeAll(
		subscriptionTestLayer(store),
		Layer.succeed(DbService, DbService.of({ db: dbFake })),
		Layer.succeed(
			BillingProviders,
			BillingProviders.of({
				defaultCode: BILLING_PROVIDER.DEVELOPMENT,
				checkoutProvider: adapter,
				providerOf: (code): TBillingProviderAdapter | null =>
					code === adapter.code ? adapter : null,
			}),
		),
		Layer.succeed(
			BillingEventRepo,
			BillingEventRepo.of({
				insertIfAbsent: (draft) =>
					Effect.sync((): TBillingEventRow | null =>
						match(billing.events.has(draft.eventId))
							.with(true, (): null => null)
							.otherwise(
								(): TBillingEventRow => billingEventRowOf(billing, draft),
							),
					),
				mark: (id, status, error) =>
					Effect.sync((): void => {
						billing.events.set(id, { status, error });
					}),
			}),
		),
		Layer.succeed(
			CheckoutSessionRepo,
			CheckoutSessionRepo.of({
				create: (draft) => Effect.succeed({ ...billing.session, ...draft }),
				findById: (id) =>
					Effect.succeed(id === billing.session.id ? billing.session : null),
				markStatus: (_id, status, completedAt) =>
					Effect.sync((): void => {
						billing.session = { ...billing.session, status, completedAt };
					}),
			}),
		),
	);

export const webhookBodyOf = (
	eventId: string,
	type: TBillingEventType,
): string =>
	JSON.stringify({
		id: eventId,
		type,
		userId: USER_ID,
		planCode: PLAN_CODE.PRO,
		checkoutSessionId: SESSION_ID,
	});

export const signatureOf = (
	body: string,
	secret: string = SECRET,
	nowMs: number = Date.now(),
): string => billingSignatureHeaderOf(secret, unixSecondsOf(nowMs), body);
