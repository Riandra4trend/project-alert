import type { TSavedOpportunity, TSavedOpportunityList } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { accountCreate, type TAccount } from "../support/accounts.ts";
import { apiFetch, apiJson } from "../support/api-fetch.ts";
import { HTTP_STATUS } from "../support/http-status.ts";
import {
	fixtureStoreClose,
	fixtureStoreOpen,
	opportunityInsert,
	type TFixtureStore,
} from "../support/opportunity-fixtures.ts";
import { SEED_CREDENTIALS, signIn } from "../support/sign-in.ts";

const FREE_SAVED_LIMIT = 10;
const FIXTURE_COUNT = FREE_SAVED_LIMIT + 1;
const OLDER_THAN_DELAY_HOURS = 48;

let store: TFixtureStore;
let freeAccount: TAccount;
let proCookie = "";
let ids: readonly string[] = [];
let hiddenId = "";

const save = (cookie: string, opportunityId: string): Promise<Response> =>
	apiFetch({
		path: "/saved-opportunities",
		cookie,
		method: "POST",
		body: { opportunityId },
	});

const savedTotal = async (cookie: string): Promise<number> =>
	(
		await apiJson<TSavedOpportunityList>({
			path: "/saved-opportunities?pageSize=100",
			cookie,
		})
	).total;

beforeAll(async (): Promise<void> => {
	const adminCookie = await signIn(SEED_CREDENTIALS.admin);
	freeAccount = await accountCreate(adminCookie, "saved");
	proCookie = await signIn(SEED_CREDENTIALS.viewer);
	store = fixtureStoreOpen();
	const created: string[] = [];
	for (const index of A.range(1, FIXTURE_COUNT)) {
		created.push(
			await opportunityInsert(store, {
				title: `Saved fixture ${index}`,
				firstSeenHoursAgo: OLDER_THAN_DELAY_HOURS,
			}),
		);
	}
	ids = created;
	hiddenId = await opportunityInsert(store, {
		title: "Saved hidden fixture",
		firstSeenHoursAgo: OLDER_THAN_DELAY_HOURS,
		hidden: true,
	});
});

afterAll(async (): Promise<void> => {
	await fixtureStoreClose(store);
});

describe("saved opportunities", () => {
	it("lets a free account save up to its plan limit and refuses one more", async (): Promise<void> => {
		const withinLimit = A.take(ids, FREE_SAVED_LIMIT);
		for (const opportunityId of withinLimit) {
			expect((await save(freeAccount.cookie, opportunityId)).status).toBe(
				HTTP_STATUS.OK,
			);
		}
		expect(await savedTotal(freeAccount.cookie)).toBe(FREE_SAVED_LIMIT);

		const over = A.at(ids, FREE_SAVED_LIMIT) ?? "";
		expect((await save(freeAccount.cookie, over)).status).toBe(
			HTTP_STATUS.FORBIDDEN,
		);
		expect(await savedTotal(freeAccount.cookie)).toBe(FREE_SAVED_LIMIT);
	});

	it("treats saving an already saved record as a no-op even at the limit", async (): Promise<void> => {
		const first = A.head(ids) ?? "";
		const response = await save(freeAccount.cookie, first);

		expect(response.status).toBe(HTTP_STATUS.OK);
		const saved = (await response.json()) as TSavedOpportunity;
		expect(saved.opportunity.id).toBe(first);
		expect(saved.opportunity.saved).toBe(true);
		expect(await savedTotal(freeAccount.cookie)).toBe(FREE_SAVED_LIMIT);
	});

	it("frees a slot when a saved record is removed", async (): Promise<void> => {
		const first = A.head(ids) ?? "";
		const removed = await apiFetch({
			path: `/saved-opportunities/${first}`,
			cookie: freeAccount.cookie,
			method: "DELETE",
		});
		expect(removed.status).toBe(HTTP_STATUS.OK);

		const over = A.at(ids, FREE_SAVED_LIMIT) ?? "";
		expect((await save(freeAccount.cookie, over)).status).toBe(HTTP_STATUS.OK);
		expect(await savedTotal(freeAccount.cookie)).toBe(FREE_SAVED_LIMIT);
	});

	it("puts no limit on a Pro subscriber", async (): Promise<void> => {
		for (const opportunityId of ids) {
			expect((await save(proCookie, opportunityId)).status).toBe(
				HTTP_STATUS.OK,
			);
		}
		const list = await apiJson<TSavedOpportunityList>({
			path: "/saved-opportunities?pageSize=100",
			cookie: proCookie,
		});
		const savedIds = A.map(list.items, (item) => item.opportunity.id);
		expect(
			A.every(ids, (opportunityId) => A.includes(savedIds, opportunityId)),
		).toBe(true);
	});

	it("refuses to save a hidden record and requires a session", async (): Promise<void> => {
		expect((await save(proCookie, hiddenId)).status).toBe(
			HTTP_STATUS.NOT_FOUND,
		);
		expect((await save("", A.head(ids) ?? "")).status).toBe(
			HTTP_STATUS.UNAUTHORIZED,
		);
	});
});
