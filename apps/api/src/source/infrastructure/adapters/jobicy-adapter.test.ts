import {
	COMPENSATION_PERIOD,
	ELIGIBILITY_SCOPE,
	EMPLOYMENT_TYPE,
	REMOTE_TYPE,
	SENIORITY,
} from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	fakeRun,
	fixture,
	runAdapter,
} from "#/source/infrastructure/adapters/adapter-test-support.ts";
import { jobicyAdapter } from "#/source/infrastructure/adapters/jobicy-adapter.ts";

const PAGE_1 = "https://jobicy.com/api/jobs?count=100";
const PAGE_2 = "https://jobicy.com/api/jobs?count=100&cursor=cursor-page-2";
const routes = {
	[PAGE_1]: fixture("jobicy-page-1.json"),
	[PAGE_2]: fixture("jobicy-page-2.json"),
};

describe("jobicyAdapter", () => {
	it("follows the cursor until hasMore is false", async (): Promise<void> => {
		const run = fakeRun(routes, { maxPages: 5 });
		const output = await runAdapter(jobicyAdapter, run);

		expect(run.requests).toHaveLength(2);
		expect(output.drafts).toHaveLength(3);

		const [engineer, success, partTime] = output.drafts;
		expect(engineer).toMatchObject({
			sourceOpportunityId: "156858",
			organizationName: "GiveDirectly",
			remoteType: REMOTE_TYPE.REMOTE,
			eligibilityScope: ELIGIBILITY_SCOPE.RESTRICTED,
			seniority: SENIORITY.SENIOR,
			compensation: { currency: "USD", period: COMPENSATION_PERIOD.YEAR },
		});
		expect(engineer?.eligibleCountries).toEqual(
			expect.arrayContaining(["CA", "GB", "US"]),
		);
		expect(engineer?.eligibleCountries).toHaveLength(3);
		expect(success?.compensation).toMatchObject({
			min: null,
			max: null,
			currency: null,
		});
		expect(success?.eligibleCountries).toEqual(["MX"]);
		expect(partTime?.job?.employmentType).toBe(EMPLOYMENT_TYPE.PART_TIME);
		expect(partTime?.compensation.currency).toBe("GBP");
	});

	it("caps the page size setting at 200", async (): Promise<void> => {
		const run = fakeRun(
			{
				"https://jobicy.com/api/jobs?count=200": fixture("jobicy-page-2.json"),
			},
			{ settings: { pageSize: 500 } },
		);
		const output = await runAdapter(jobicyAdapter, run);

		expect(output.drafts).toHaveLength(1);
	});
});
