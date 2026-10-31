import {
	COMPENSATION_PERIOD,
	OPPORTUNITY_TYPE,
	PRICING_MODEL,
	RUN_ERROR_KIND,
} from "@app/schemas";
import { Effect, Exit } from "effect";
import { describe, expect, it } from "vitest";
import {
	fakeRun,
	fixture,
	runAdapter,
} from "#/source/infrastructure/adapters/adapter-test-support.ts";
import { freelancerAdapter } from "#/source/infrastructure/adapters/freelancer-adapter.ts";

const BASE = "https://www.freelancer.com/api/projects/0.1/projects/active/";
const QUERY = "&job_details=true&full_description=true&sort_field=time_updated";
const PAGE_1 = `${BASE}?limit=3&offset=0${QUERY}`;
const PAGE_2 = `${BASE}?limit=3&offset=3${QUERY}`;
const routes = {
	[PAGE_1]: fixture("freelancer-page-1.json"),
	[PAGE_2]: fixture("freelancer-page-2.json"),
};
const settings = { pageSize: 3 };

describe("freelancerAdapter", () => {
	it("pages with limit and offset and sends the token header", async (): Promise<void> => {
		const run = fakeRun(routes, { settings, credential: "token-1" });
		const output = await runAdapter(freelancerAdapter, run);

		expect(run.requests).toHaveLength(2);
		expect(run.requests[0]?.headers?.["freelancer-oauth-v1"]).toBe("token-1");
		expect(run.requests[0]?.url).not.toContain("user_");
		expect(output.drafts).toHaveLength(4);

		const [fixed, pounds, hourly] = output.drafts;
		expect(fixed).toMatchObject({
			type: OPPORTUNITY_TYPE.FREELANCE_PROJECT,
			sourceOpportunityId: "40785547",
			canonicalUrl:
				"https://www.freelancer.com/projects/sales/Retail-Dynamics-Live-Demo",
			organizationName: null,
			compensation: {
				min: 30,
				max: 250,
				currency: "USD",
				period: COMPENSATION_PERIOD.PROJECT,
			},
			job: null,
		});
		expect(fixed?.project).toMatchObject({
			pricingModel: PRICING_MODEL.FIXED,
			budgetMin: 30,
			budgetMax: 250,
			hourlyRateMin: null,
			bidCount: 5,
		});
		expect(fixed?.skills).toContain("sales");
		expect(fixed?.skills).toContain("business intelligence");
		expect(fixed?.publishedAt?.getTime()).toBe(1792908797 * 1000);
		expect(pounds?.compensation.currency).toBe("GBP");
		expect(pounds?.skills).toContain("power_bi");
		expect(hourly?.project).toMatchObject({
			pricingModel: PRICING_MODEL.HOURLY,
			hourlyRateMin: 50,
			hourlyRateMax: 200,
			budgetMin: null,
			workload: "40 hours per week",
		});
		expect(hourly?.skills).toEqual(
			expect.arrayContaining(["php", "flutter", "ios"]),
		);
	});

	it("fails with a config error when no credential is given", async (): Promise<void> => {
		const run = fakeRun(routes, { settings });
		const exit = await Effect.runPromiseExit(
			freelancerAdapter.collect(run.context),
		);

		expect(run.requests).toHaveLength(0);
		expect(Exit.isFailure(exit)).toBe(true);
		expect(JSON.stringify(exit)).toContain(RUN_ERROR_KIND.CONFIG);
	});
});
