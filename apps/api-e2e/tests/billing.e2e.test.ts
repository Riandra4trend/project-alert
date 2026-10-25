import { WEB_QUERY, WEB_ROUTE, webPathOf } from "@app/contract";
import {
	BILLING_PROVIDER,
	CHECKOUT_OUTCOME,
	PLAN_CODE,
	SUBSCRIPTION_STATUS,
	type TCheckoutSession,
	type TPlanList,
	type TSubscriptionSummary,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { beforeAll, describe, expect, it } from "vitest";
import { accountCreate, type TAccount } from "../support/accounts.ts";
import { apiFetch, apiJson } from "../support/api-fetch.ts";
import { BASE_URL } from "../support/client.ts";
import { HTTP_STATUS } from "../support/http-status.ts";
import { SEED_CREDENTIALS, signIn } from "../support/sign-in.ts";

const ANONYMOUS = "";
const SIGNATURE_HEADER = "x-billing-signature";
const FORGED_SIGNATURE = "t=1700000000,v1=00ff00ff00ff00ff00ff00ff00ff00ff";
const UNKNOWN_PROVIDER = "acme-pay";

let adminCookie = "";
let memberCookie = "";

const trialStart = (cookie: string): Promise<Response> =>
	apiFetch({
		path: "/me/subscription/trial",
		cookie,
		method: "POST",
		body: { planCode: PLAN_CODE.PRO },
	});

const checkoutComplete = (
	cookie: string,
	sessionId: string,
): Promise<Response> =>
	apiFetch({
		path: `/billing/checkout-sessions/${sessionId}/complete`,
		cookie,
		method: "POST",
		body: { sessionId, outcome: CHECKOUT_OUTCOME.SUCCEEDED },
	});

const webhookPost = (provider: string): Promise<Response> =>
	fetch(`${BASE_URL}/api/billing/webhooks/${provider}`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			[SIGNATURE_HEADER]: FORGED_SIGNATURE,
		},
		body: JSON.stringify({ id: "evt_forged", type: "checkout.completed" }),
	});

beforeAll(async (): Promise<void> => {
	adminCookie = await signIn(SEED_CREDENTIALS.admin);
	memberCookie = await signIn(SEED_CREDENTIALS.member);
});

describe("public plan catalog", () => {
	it("lists the seeded plans to anyone", async (): Promise<void> => {
		const response = await apiFetch({ path: "/plans", cookie: ANONYMOUS });
		expect(response.status).toBe(HTTP_STATUS.OK);

		const plans = (await response.json()) as TPlanList;
		const codes = A.map(plans.items, (plan) => plan.code);
		expect(codes).toEqual(
			expect.arrayContaining([
				PLAN_CODE.FREE,
				PLAN_CODE.PRO,
				PLAN_CODE.PRO_ANNUAL,
			]),
		);
	});
});

describe("trial", () => {
	it("starts a Pro trial once per account", async (): Promise<void> => {
		const account = await accountCreate(adminCookie, "trial");
		const before = await apiJson<TSubscriptionSummary>({
			path: "/me/subscription",
			cookie: account.cookie,
		});
		expect(before.planCode).toBe(PLAN_CODE.FREE);
		expect(before.trialAvailable).toBe(true);

		const started = await trialStart(account.cookie);
		expect(started.status).toBe(HTTP_STATUS.OK);
		const summary = (await started.json()) as TSubscriptionSummary;
		expect(summary.planCode).toBe(PLAN_CODE.PRO);
		expect(summary.status).toBe(SUBSCRIPTION_STATUS.TRIALING);
		expect(summary.trialEndsAt).not.toBeNull();
		expect(summary.trialAvailable).toBe(false);

		expect((await trialStart(account.cookie)).status).toBe(
			HTTP_STATUS.CONFLICT,
		);
	});

	it("requires a session", async (): Promise<void> => {
		expect((await trialStart(ANONYMOUS)).status).toBe(HTTP_STATUS.UNAUTHORIZED);
	});
});

describe("development checkout", () => {
	let account: TAccount;
	let session: TCheckoutSession;

	beforeAll(async (): Promise<void> => {
		account = await accountCreate(adminCookie, "checkout");
		session = await apiJson<TCheckoutSession>({
			path: "/me/subscription/checkout",
			cookie: account.cookie,
			method: "POST",
			body: { planCode: PLAN_CODE.PRO },
		});
	});

	it("opens a development checkout session pointing at the web checkout page", (): void => {
		expect(session.provider).toBe(BILLING_PROVIDER.DEVELOPMENT);
		expect(session.checkoutUrl).toContain(
			`${webPathOf(WEB_ROUTE.BILLING_CHECKOUT)}?${WEB_QUERY.SESSION}=${session.sessionId}`,
		);
	});

	it("refuses to complete another account's session", async (): Promise<void> => {
		expect(
			(await checkoutComplete(memberCookie, session.sessionId)).status,
		).toBe(HTTP_STATUS.NOT_FOUND);
	});

	it("activates Pro through the signed webhook path", async (): Promise<void> => {
		const response = await checkoutComplete(account.cookie, session.sessionId);
		expect(response.status).toBe(HTTP_STATUS.OK);

		const summary = await apiJson<TSubscriptionSummary>({
			path: "/me/subscription",
			cookie: account.cookie,
		});
		expect(summary.planCode).toBe(PLAN_CODE.PRO);
		expect(summary.status).toBe(SUBSCRIPTION_STATUS.ACTIVE);
		expect(summary.provider).toBe(BILLING_PROVIDER.DEVELOPMENT);
		expect(summary.entitlements.listingDelayHours).toBe(0);
	});

	it("rejects a replayed completion", async (): Promise<void> => {
		expect(
			(await checkoutComplete(account.cookie, session.sessionId)).status,
		).toBe(HTTP_STATUS.CONFLICT);
	});
});

describe("billing webhooks", () => {
	it("rejects a payload with a forged signature", async (): Promise<void> => {
		expect((await webhookPost(BILLING_PROVIDER.DEVELOPMENT)).status).toBe(
			HTTP_STATUS.BAD_REQUEST,
		);
	});

	it("answers 404 for an unknown provider", async (): Promise<void> => {
		expect((await webhookPost(UNKNOWN_PROVIDER)).status).toBe(
			HTTP_STATUS.NOT_FOUND,
		);
	});
});
