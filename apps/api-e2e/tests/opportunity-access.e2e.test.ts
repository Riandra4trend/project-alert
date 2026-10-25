import {
	COMPENSATION_PERIOD,
	CURRENCY,
	EMPLOYMENT_TYPE,
	OPPORTUNITY_TYPE,
	PLAN_CODE,
	PRICING_MODEL,
	REMOTE_TYPE,
	type TOpportunityDetail,
	type TOpportunityFacets,
	type TOpportunityList,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { apiFetch, apiJson } from "../support/api-fetch.ts";
import { uniqueSuffix } from "../support/accounts.ts";
import { HTTP_STATUS } from "../support/http-status.ts";
import {
	fixtureStoreClose,
	fixtureStoreOpen,
	opportunityInsert,
	SEEDED_SOURCE,
	type TFixtureStore,
} from "../support/opportunity-fixtures.ts";
import { SEED_CREDENTIALS, signIn } from "../support/sign-in.ts";

const ANONYMOUS = "";
const FREE_DELAY_HOURS = 24;
const PAGE_SIZE = 100;
const MARK = `access${uniqueSuffix().replace(/\d/g, "x")}`;
const SKILL = {
	SHARED: `e2e-shared-${uniqueSuffix()}`,
	FRESH: `e2e-fresh-${uniqueSuffix()}`,
	GHOST: `e2e-ghost-${uniqueSuffix()}`,
} as const;

let store: TFixtureStore;
let memberCookie = "";
let proCookie = "";
const id = {
	oldJob: "",
	oldProject: "",
	freshJob: "",
	hidden: "",
	duplicate: "",
};

const listOf = (cookie: string, query = ""): Promise<TOpportunityList> =>
	apiJson<TOpportunityList>({
		path: `/opportunities?pageSize=${PAGE_SIZE}&search=${MARK}${query}`,
		cookie,
	});

const idsOf = (list: TOpportunityList): readonly string[] =>
	A.sort(
		A.map(list.items, (item) => item.id),
		(left, right) => left.localeCompare(right),
	);

const sorted = (ids: readonly string[]): readonly string[] =>
	A.sort(ids, (left, right) => left.localeCompare(right));

const facetsOf = (cookie: string): Promise<TOpportunityFacets> =>
	apiJson<TOpportunityFacets>({ path: "/opportunity-facets", cookie });

const skillCount = (facets: TOpportunityFacets, skill: string): number =>
	A.find(facets.skills, (bucket) => bucket.key === skill)?.count ?? 0;

beforeAll(async (): Promise<void> => {
	memberCookie = await signIn(SEED_CREDENTIALS.member);
	proCookie = await signIn(SEED_CREDENTIALS.viewer);
	store = fixtureStoreOpen();
	id.oldJob = await opportunityInsert(store, {
		title: `${MARK} Platform engineer`,
		firstSeenHoursAgo: 48,
		publishedHoursAgo: 50,
		remoteType: REMOTE_TYPE.REMOTE,
		skills: [SKILL.SHARED],
		employmentType: EMPLOYMENT_TYPE.FULL_TIME,
		compensation: {
			min: 120_000,
			max: 150_000,
			currency: CURRENCY.USD,
			period: COMPENSATION_PERIOD.YEAR,
		},
	});
	id.oldProject = await opportunityInsert(store, {
		title: `${MARK} Landing page build`,
		type: OPPORTUNITY_TYPE.FREELANCE_PROJECT,
		sourceId: SEEDED_SOURCE.REMOTEOK,
		firstSeenHoursAgo: 72,
		remoteType: REMOTE_TYPE.ONSITE,
		pricingModel: PRICING_MODEL.FIXED,
		compensation: {
			min: 4_000,
			max: 5_000,
			currency: CURRENCY.EUR,
			period: COMPENSATION_PERIOD.PROJECT,
		},
	});
	id.freshJob = await opportunityInsert(store, {
		title: `${MARK} Data engineer`,
		firstSeenHoursAgo: 1,
		publishedHoursAgo: 1,
		remoteType: REMOTE_TYPE.REMOTE,
		skills: [SKILL.SHARED, SKILL.FRESH],
		employmentType: EMPLOYMENT_TYPE.CONTRACT,
		compensation: {
			min: 80_000,
			max: 90_000,
			currency: CURRENCY.USD,
			period: COMPENSATION_PERIOD.YEAR,
		},
	});
	id.hidden = await opportunityInsert(store, {
		title: `${MARK} Hidden role`,
		firstSeenHoursAgo: 48,
		skills: [SKILL.GHOST],
		hidden: true,
	});
	id.duplicate = await opportunityInsert(store, {
		title: `${MARK} Platform engineer copy`,
		sourceId: SEEDED_SOURCE.REMOTEOK,
		firstSeenHoursAgo: 48,
		skills: [SKILL.GHOST],
		duplicateOfId: id.oldJob,
	});
});

afterAll(async (): Promise<void> => {
	await fixtureStoreClose(store);
});

describe("opportunity listing access", () => {
	it("shows anonymous and free viewers only records older than the delay", async (): Promise<void> => {
		const expected = sorted([id.oldJob, id.oldProject]);
		for (const cookie of [ANONYMOUS, memberCookie]) {
			const list = await listOf(cookie);
			expect(idsOf(list)).toStrictEqual(expected);
			expect(list.total).toBe(2);
			expect(list.access).toStrictEqual({
				planCode: PLAN_CODE.FREE,
				delayHours: FREE_DELAY_HOURS,
				hiddenCount: 1,
			});
		}
	});

	it("shows a Pro subscriber every visible record without delay", async (): Promise<void> => {
		const list = await listOf(proCookie);

		expect(idsOf(list)).toStrictEqual(
			sorted([id.oldJob, id.oldProject, id.freshJob]),
		);
		expect(list.access.planCode).toBe(PLAN_CODE.PRO);
		expect(list.access.delayHours).toBe(0);
		expect(list.access.hiddenCount).toBe(0);
	});

	it("never lists hidden records or duplicates", async (): Promise<void> => {
		for (const cookie of [ANONYMOUS, memberCookie, proCookie]) {
			const ids = idsOf(await listOf(cookie));
			expect(ids).not.toContain(id.hidden);
			expect(ids).not.toContain(id.duplicate);
		}
	});

	it("locks the detail of a newer record for free viewers only", async (): Promise<void> => {
		const path = `/opportunities/${id.freshJob}`;

		expect((await apiFetch({ path, cookie: ANONYMOUS })).status).toBe(
			HTTP_STATUS.FORBIDDEN,
		);
		expect((await apiFetch({ path, cookie: memberCookie })).status).toBe(
			HTTP_STATUS.FORBIDDEN,
		);
		const response = await apiFetch({ path, cookie: proCookie });
		expect(response.status).toBe(HTTP_STATUS.OK);
		expect(((await response.json()) as TOpportunityDetail).id).toBe(
			id.freshJob,
		);
	});

	it("serves an older detail to anyone and hides a hidden record", async (): Promise<void> => {
		const response = await apiFetch({
			path: `/opportunities/${id.oldJob}`,
			cookie: ANONYMOUS,
		});
		expect(response.status).toBe(HTTP_STATUS.OK);
		const detail = (await response.json()) as TOpportunityDetail;
		expect(detail.job?.employmentType).toBe(EMPLOYMENT_TYPE.FULL_TIME);
		expect(detail.compensation.currency).toBe(CURRENCY.USD);

		const hidden = await apiFetch({
			path: `/opportunities/${id.hidden}`,
			cookie: proCookie,
		});
		expect(hidden.status).toBe(HTTP_STATUS.NOT_FOUND);
	});
});

describe("opportunity listing filters", () => {
	it("filters by type, remote type and detail fields", async (): Promise<void> => {
		const projects = await listOf(
			proCookie,
			`&type=${OPPORTUNITY_TYPE.FREELANCE_PROJECT}`,
		);
		expect(idsOf(projects)).toStrictEqual([id.oldProject]);

		const remote = await listOf(proCookie, `&remote=${REMOTE_TYPE.REMOTE}`);
		expect(idsOf(remote)).toStrictEqual(sorted([id.oldJob, id.freshJob]));

		const fullTime = await listOf(
			proCookie,
			`&employmentType=${EMPLOYMENT_TYPE.FULL_TIME}`,
		);
		expect(idsOf(fullTime)).toStrictEqual([id.oldJob]);

		const fixed = await listOf(
			proCookie,
			`&pricingModel=${PRICING_MODEL.FIXED}`,
		);
		expect(idsOf(fixed)).toStrictEqual([id.oldProject]);
	});

	it("filters by skills and keeps the hidden count in the filtered scope", async (): Promise<void> => {
		const query = `&skills[]=${SKILL.FRESH}`;

		expect(idsOf(await listOf(proCookie, query))).toStrictEqual([id.freshJob]);
		const free = await listOf(memberCookie, query);
		expect(free.items).toStrictEqual([]);
		expect(free.access.hiddenCount).toBe(1);

		const shared = await listOf(memberCookie, `&skills[]=${SKILL.SHARED}`);
		expect(idsOf(shared)).toStrictEqual([id.oldJob]);
		expect(shared.access.hiddenCount).toBe(1);
	});

	it("filters by minimum compensation in the requested currency", async (): Promise<void> => {
		const dollars = await listOf(
			proCookie,
			`&minCompensation=100000&currency=${CURRENCY.USD}`,
		);
		expect(idsOf(dollars)).toStrictEqual([id.oldJob]);

		const euros = await listOf(
			proCookie,
			`&minCompensation=1000&currency=${CURRENCY.EUR}`,
		);
		expect(idsOf(euros)).toStrictEqual([id.oldProject]);

		const pounds = await listOf(
			proCookie,
			`&minCompensation=1000&currency=${CURRENCY.GBP}`,
		);
		expect(pounds.items).toStrictEqual([]);
	});
});

describe("opportunity facets", () => {
	it("counts only the records the viewer may list", async (): Promise<void> => {
		const free = await facetsOf(ANONYMOUS);
		const pro = await facetsOf(proCookie);
		const unfiltered = await apiJson<TOpportunityList>({
			path: "/opportunities?pageSize=1",
			cookie: ANONYMOUS,
		});

		expect(skillCount(free, SKILL.SHARED)).toBe(1);
		expect(skillCount(free, SKILL.FRESH)).toBe(0);
		expect(skillCount(pro, SKILL.SHARED)).toBe(2);
		expect(skillCount(pro, SKILL.FRESH)).toBe(1);
		expect(skillCount(pro, SKILL.GHOST)).toBe(0);
		expect(free.total).toBe(unfiltered.total);
		expect(pro.total).toBe(free.total + unfiltered.access.hiddenCount);
	});
});
