import {
	RUN_STATUS,
	RUN_TRIGGER,
	SOURCE_LIMIT,
	type TSource,
	type TSourceList,
	type TSourcePublicList,
	type TSourceRun,
	type TSourceRunList,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { apiFetch, apiJson } from "../support/api-fetch.ts";
import { HTTP_STATUS } from "../support/http-status.ts";
import { SEEDED_SOURCE } from "../support/opportunity-fixtures.ts";
import { SEED_CREDENTIALS, signIn } from "../support/sign-in.ts";

const ANONYMOUS = "";
const SOURCE_PATH = `/admin/sources/${SEEDED_SOURCE.ARBEITNOW}`;
const UPDATED_INTERVAL = 120;
const UNKNOWN_SOURCE = "no-such-source";

let adminCookie = "";
let memberCookie = "";
let viewerCookie = "";
let originalInterval = 0;

const update = (cookie: string, intervalMinutes: number): Promise<Response> =>
	apiFetch({
		path: SOURCE_PATH,
		cookie,
		method: "PATCH",
		body: { id: SEEDED_SOURCE.ARBEITNOW, intervalMinutes },
	});

const runRequest = (cookie: string, id: string): Promise<Response> =>
	apiFetch({
		path: `/admin/sources/${id}/runs`,
		cookie,
		method: "POST",
		body: { id },
	});

beforeAll(async (): Promise<void> => {
	adminCookie = await signIn(SEED_CREDENTIALS.admin);
	memberCookie = await signIn(SEED_CREDENTIALS.member);
	viewerCookie = await signIn(SEED_CREDENTIALS.viewer);
	originalInterval = (
		await apiJson<TSource>({ path: SOURCE_PATH, cookie: adminCookie })
	).intervalMinutes;
});

afterAll(async (): Promise<void> => {
	await update(adminCookie, originalInterval);
});

describe("admin source procedures", () => {
	it("lists the seeded catalog to an admin", async (): Promise<void> => {
		const response = await apiFetch({
			path: "/admin/sources",
			cookie: adminCookie,
		});
		expect(response.status).toBe(HTTP_STATUS.OK);

		const list = (await response.json()) as TSourceList;
		const enabledOf = (id: string): boolean | undefined =>
			A.find(list.items, (source) => source.id === id)?.enabled;
		expect(enabledOf(SEEDED_SOURCE.ARBEITNOW)).toBe(true);
		expect(enabledOf(SEEDED_SOURCE.FREELANCER)).toBe(false);
	});

	it("refuses members and viewers with 403 and anonymous callers with 401", async (): Promise<void> => {
		for (const cookie of [memberCookie, viewerCookie]) {
			expect((await apiFetch({ path: "/admin/sources", cookie })).status).toBe(
				HTTP_STATUS.FORBIDDEN,
			);
			expect((await apiFetch({ path: SOURCE_PATH, cookie })).status).toBe(
				HTTP_STATUS.FORBIDDEN,
			);
			expect((await update(cookie, UPDATED_INTERVAL)).status).toBe(
				HTTP_STATUS.FORBIDDEN,
			);
			expect((await runRequest(cookie, SEEDED_SOURCE.ARBEITNOW)).status).toBe(
				HTTP_STATUS.FORBIDDEN,
			);
		}
		expect(
			(await apiFetch({ path: "/admin/sources", cookie: ANONYMOUS })).status,
		).toBe(HTTP_STATUS.UNAUTHORIZED);
	});

	it("validates the collection settings before saving them", async (): Promise<void> => {
		const tooShort = await update(adminCookie, SOURCE_LIMIT.INTERVAL_MIN - 1);
		expect(tooShort.status).toBe(HTTP_STATUS.BAD_REQUEST);

		const saved = await update(adminCookie, UPDATED_INTERVAL);
		expect(saved.status).toBe(HTTP_STATUS.OK);
		expect(((await saved.json()) as TSource).intervalMinutes).toBe(
			UPDATED_INTERVAL,
		);
	});

	it("queues a manual run and lists it", async (): Promise<void> => {
		const response = await runRequest(adminCookie, SEEDED_SOURCE.ARBEITNOW);
		expect(response.status).toBe(HTTP_STATUS.OK);

		const run = (await response.json()) as TSourceRun;
		expect(run.sourceId).toBe(SEEDED_SOURCE.ARBEITNOW);
		expect(run.status).toBe(RUN_STATUS.QUEUED);
		expect(run.trigger).toBe(RUN_TRIGGER.MANUAL);

		const runs = await apiJson<TSourceRunList>({
			path: `/admin/source-runs?sourceId=${SEEDED_SOURCE.ARBEITNOW}`,
			cookie: adminCookie,
		});
		expect(A.some(runs.items, (item) => item.id === run.id)).toBe(true);
	});

	it("answers 404 for an unknown source", async (): Promise<void> => {
		expect((await runRequest(adminCookie, UNKNOWN_SOURCE)).status).toBe(
			HTTP_STATUS.NOT_FOUND,
		);
	});
});

describe("public source list", () => {
	it("shows enabled sources to anonymous visitors without operational fields", async (): Promise<void> => {
		const response = await apiFetch({ path: "/sources", cookie: ANONYMOUS });
		expect(response.status).toBe(HTTP_STATUS.OK);

		const list = (await response.json()) as TSourcePublicList;
		const ids = A.map(list.items, (source) => source.id);
		expect(ids).toContain(SEEDED_SOURCE.ARBEITNOW);
		expect(ids).not.toContain(SEEDED_SOURCE.FREELANCER);
		expect(A.head(list.items)).not.toHaveProperty("config");
	});
});
