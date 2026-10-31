import {
	ALERT_FREQUENCY,
	type TNotificationPreference,
	type TNotificationUnsubscribeOutput,
} from "@app/schemas";
import { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { accountCreate } from "../support/accounts.ts";
import { apiFetch, apiJson } from "../support/api-fetch.ts";
import { BASE_URL } from "../support/client.ts";
import { HTTP_STATUS } from "../support/http-status.ts";
import { E2E_DATABASE_URL } from "../support/services.ts";
import { SEED_CREDENTIALS, signIn } from "../support/sign-in.ts";

const PREFERENCES_PATH = "/me/notification-preferences";
const UNSUBSCRIBE_PATH = "/notifications/unsubscribe";
const UNKNOWN_TOKEN = "unknown-token-that-matches-nobody-0000";
const ONE_CLICK_BODY = "List-Unsubscribe=One-Click";

let adminCookie = "";
let pool: Pool;

const preferencesOf = (cookie: string): Promise<TNotificationPreference> =>
	apiJson<TNotificationPreference>({ path: PREFERENCES_PATH, cookie });

const tokenOf = async (userId: string): Promise<string> => {
	const result = await pool.query<{ unsubscribe_token: string }>(
		"SELECT unsubscribe_token FROM notification_preference WHERE user_id = $1",
		[userId],
	);
	return result.rows[0]?.unsubscribe_token ?? "";
};

const subscribedAccount = async (
	label: string,
): Promise<{ cookie: string; token: string }> => {
	const account = await accountCreate(adminCookie, label);
	const preferences = await preferencesOf(account.cookie);
	const enabled = await apiFetch({
		path: PREFERENCES_PATH,
		cookie: account.cookie,
		method: "PUT",
		body: {
			...preferences,
			emailEnabled: true,
			frequency: ALERT_FREQUENCY.DAILY,
		},
	});
	expect(enabled.status).toBe(HTTP_STATUS.OK);
	return { cookie: account.cookie, token: await tokenOf(account.id) };
};

const oneClick = (token: string): Promise<Response> =>
	fetch(`${BASE_URL}/api${UNSUBSCRIBE_PATH}/${encodeURIComponent(token)}`, {
		method: "POST",
		headers: { "Content-Type": "application/x-www-form-urlencoded" },
		body: ONE_CLICK_BODY,
	});

beforeAll(async (): Promise<void> => {
	adminCookie = await signIn(SEED_CREDENTIALS.admin);
	pool = new Pool({ connectionString: E2E_DATABASE_URL });
});

afterAll(async (): Promise<void> => {
	await pool.end();
});

describe("unsubscribe by token", () => {
	it("disables email alerts for the token owner without a session", async (): Promise<void> => {
		const account = await subscribedAccount("unsubscribe");
		expect(account.token).not.toBe("");

		const response = await apiFetch({
			path: UNSUBSCRIBE_PATH,
			cookie: "",
			method: "POST",
			body: { token: account.token },
		});
		expect(response.status).toBe(HTTP_STATUS.OK);
		expect(
			(await response.json()) as TNotificationUnsubscribeOutput,
		).toStrictEqual({ unsubscribed: true });
		expect((await preferencesOf(account.cookie)).emailEnabled).toBe(false);
	});

	it("answers unsubscribed false for a token that matches nobody", async (): Promise<void> => {
		const output = await apiJson<TNotificationUnsubscribeOutput>({
			path: UNSUBSCRIBE_PATH,
			cookie: "",
			method: "POST",
			body: { token: UNKNOWN_TOKEN },
		});

		expect(output).toStrictEqual({ unsubscribed: false });
	});
});

describe("one-click unsubscribe", () => {
	it("disables email alerts through the List-Unsubscribe-Post form", async (): Promise<void> => {
		const account = await subscribedAccount("one-click");

		expect((await oneClick(account.token)).status).toBe(HTTP_STATUS.OK);
		expect((await preferencesOf(account.cookie)).emailEnabled).toBe(false);
	});

	it("answers the same way for an unknown token", async (): Promise<void> => {
		expect((await oneClick(UNKNOWN_TOKEN)).status).toBe(HTTP_STATUS.OK);
	});
});
