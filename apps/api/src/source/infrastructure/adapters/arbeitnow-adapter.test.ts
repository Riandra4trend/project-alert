import { A } from "@mobily/ts-belt";
import {
	COMPENSATION_PERIOD,
	EMPLOYMENT_TYPE,
	OPPORTUNITY_TYPE,
	REMOTE_TYPE,
	SENIORITY,
} from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	fakeRun,
	fixture,
	runAdapter,
} from "#/source/infrastructure/adapters/adapter-test-support.ts";
import { arbeitnowAdapter } from "#/source/infrastructure/adapters/arbeitnow-adapter.ts";

const PAGE_1 = "https://www.arbeitnow.com/api/job-board-api";
const PAGE_2 = "https://www.arbeitnow.com/api/job-board-api?page=2";
const routes = {
	[PAGE_1]: fixture("arbeitnow-page-1.json"),
	[PAGE_2]: fixture("arbeitnow-page-2.json"),
};

describe("arbeitnowAdapter", () => {
	it("maps jobs and follows links.next until maxPages", async (): Promise<void> => {
		const run = fakeRun(routes, { maxPages: 2 });
		const output = await runAdapter(arbeitnowAdapter, run);

		expect(A.map(run.requests, (request): string => request.url)).toEqual([
			PAGE_1,
			PAGE_2,
		]);
		expect(output.pages).toBe(2);
		expect(output.invalid).toBe(0);
		expect(output.drafts).toHaveLength(5);

		const [manager, freelance, intern, remote, unknownType] = output.drafts;
		expect(manager).toMatchObject({
			type: OPPORTUNITY_TYPE.JOB,
			sourceOpportunityId: "engineering-manager-hamburg-316393",
			organizationName: "Sunday Gmbh",
			title: "Engineering Manager",
			locationText: "Hamburg",
			countries: [],
			remoteType: REMOTE_TYPE.UNKNOWN,
			compensation: {
				min: null,
				max: null,
				currency: null,
				period: COMPENSATION_PERIOD.UNKNOWN,
				text: null,
			},
		});
		expect(manager?.publishedAt?.toISOString()).toBe(
			"2026-10-25T03:40:12.000Z",
		);
		expect(manager?.job?.employmentType).toBe(EMPLOYMENT_TYPE.FULL_TIME);
		expect(manager?.descriptionText).not.toContain("<p");
		expect(freelance?.type).toBe(OPPORTUNITY_TYPE.FREELANCE_PROJECT);
		expect(freelance?.job).toBeNull();
		expect(freelance?.project).not.toBeNull();
		expect(freelance?.remoteType).toBe(REMOTE_TYPE.REMOTE);
		expect(intern?.job?.employmentType).toBe(EMPLOYMENT_TYPE.INTERNSHIP);
		expect(intern?.seniority).toBe(SENIORITY.INTERN);
		expect(intern?.countries).toEqual(["DE"]);
		expect(remote?.remoteType).toBe(REMOTE_TYPE.REMOTE);
		expect(unknownType?.job?.employmentType).toBe(EMPLOYMENT_TYPE.UNKNOWN);
	});

	it("stops after maxPages", async (): Promise<void> => {
		const run = fakeRun(routes, { maxPages: 1 });
		const output = await runAdapter(arbeitnowAdapter, run);

		expect(run.requests).toHaveLength(1);
		expect(output.drafts).toHaveLength(3);
	});

	it("stops when maxRecords is reached", async (): Promise<void> => {
		const run = fakeRun(routes, { maxPages: 5, maxRecords: 2 });
		const output = await runAdapter(arbeitnowAdapter, run);

		expect(run.requests).toHaveLength(1);
		expect(output.drafts).toHaveLength(2);
	});
});
