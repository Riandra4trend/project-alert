import {
	COMPENSATION_PERIOD,
	ELIGIBILITY_SCOPE,
	OPPORTUNITY_TYPE,
	PRICING_MODEL,
	SENIORITY,
} from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	fakeRun,
	fixture,
	runAdapter,
} from "#/source/infrastructure/adapters/adapter-test-support.ts";
import { himalayasAdapter } from "#/source/infrastructure/adapters/himalayas-adapter.ts";

const PAGE_1 = "https://himalayas.app/jobs/api?limit=20";
const PAGE_2 = "https://himalayas.app/jobs/api?limit=20&cursor=cursor-page-2";
const routes = {
	[PAGE_1]: fixture("himalayas-page-1.json"),
	[PAGE_2]: fixture("himalayas-page-2.json"),
};

describe("himalayasAdapter", () => {
	it("follows nextCursor and maps jobs", async (): Promise<void> => {
		const run = fakeRun(routes, {});
		const output = await runAdapter(himalayasAdapter, run);

		expect(run.requests).toHaveLength(2);
		expect(run.requests[0]?.headers?.Authorization).toBeUndefined();
		expect(output.pages).toBe(2);
		expect(output.drafts).toHaveLength(3);

		const [recruiter, contractor, scientist] = output.drafts;
		expect(recruiter).toMatchObject({
			type: OPPORTUNITY_TYPE.JOB,
			sourceOpportunityId:
				"https://himalayas.app/companies/success-matcher/jobs/senior-recruitment-officer-3201892381",
			canonicalUrl:
				"https://himalayas.app/companies/success-matcher/jobs/senior-recruitment-officer-3201892381",
			applyUrl:
				"https://himalayas.app/companies/success-matcher/jobs/senior-recruitment-officer-3201892381?utm_source=api",
			eligibilityScope: ELIGIBILITY_SCOPE.RESTRICTED,
			eligibleCountries: ["PH"],
			seniority: SENIORITY.SENIOR,
		});
		expect(recruiter?.applicationDeadline?.getTime()).toBe(1798087490 * 1000);
		expect(recruiter?.compensation.min).toBeNull();
		expect(contractor?.type).toBe(OPPORTUNITY_TYPE.FREELANCE_PROJECT);
		expect(contractor?.project?.pricingModel).toBe(PRICING_MODEL.UNKNOWN);
		expect(contractor?.eligibleCountries).toEqual(["DE"]);
		expect(scientist?.compensation).toMatchObject({
			min: 149500,
			max: 179500,
			currency: "USD",
			period: COMPENSATION_PERIOD.YEAR,
		});
		expect(scientist?.job?.salaryAnnualMin).toBe(149500);
		expect(scientist?.job?.salaryAnnualMax).toBe(179500);
	});

	it("sends the optional API key as a bearer token", async (): Promise<void> => {
		const run = fakeRun(routes, { credential: "secret-key", maxPages: 1 });
		await runAdapter(himalayasAdapter, run);

		expect(run.requests).toHaveLength(1);
		expect(run.requests[0]?.headers?.Authorization).toBe("Bearer secret-key");
	});
});
