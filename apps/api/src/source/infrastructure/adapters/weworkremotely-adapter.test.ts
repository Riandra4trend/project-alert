import {
	ELIGIBILITY_SCOPE,
	EMPLOYMENT_TYPE,
	OPPORTUNITY_STATUS,
	OPPORTUNITY_TYPE,
	REMOTE_TYPE,
} from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	fakeRun,
	fixture,
	runAdapter,
} from "#/source/infrastructure/adapters/adapter-test-support.ts";
import { weWorkRemotelyAdapter } from "#/source/infrastructure/adapters/weworkremotely-adapter.ts";

const ALL_JOBS = "https://weworkremotely.com/remote-jobs.rss";
const DESIGN = "https://weworkremotely.com/categories/remote-design-jobs.rss";
const EMPTY_FEED =
	'<?xml version="1.0"?><rss version="2.0"><channel><title>x</title></channel></rss>';
const routes = {
	[ALL_JOBS]: fixture("weworkremotely.xml"),
	[DESIGN]: EMPTY_FEED,
};

describe("weWorkRemotelyAdapter", () => {
	it("parses the RSS feed", async (): Promise<void> => {
		const output = await runAdapter(weWorkRemotelyAdapter, fakeRun(routes, {}));

		expect(output.drafts).toHaveLength(5);
		expect(output.invalid).toBe(0);
		const [carrot, emea, usa, contract, flagged] = output.drafts;
		expect(carrot).toMatchObject({
			type: OPPORTUNITY_TYPE.FREELANCE_PROJECT,
			organizationName: "Carrot",
			title: "Medical Expert, Fertility (Contractor)",
			sourceOpportunityId:
				"https://weworkremotely.com/remote-jobs/carrot-medical-expert-fertility-contractor",
			eligibilityScope: ELIGIBILITY_SCOPE.WORLDWIDE,
			eligibilityText: "Anywhere in the World",
			remoteType: REMOTE_TYPE.REMOTE,
			status: OPPORTUNITY_STATUS.ACTIVE,
			job: null,
		});
		expect(carrot?.publishedAt?.toISOString()).toBe("2026-10-24T07:31:04.000Z");
		expect(carrot?.applicationDeadline?.toISOString()).toBe(
			"2026-11-23T07:31:04.000Z",
		);
		expect(carrot?.descriptionText).toContain("Headquarters:");
		expect(emea).toMatchObject({
			organizationName: "Toptal",
			eligibilityScope: ELIGIBILITY_SCOPE.RESTRICTED,
			eligibleRegions: ["emea"],
		});
		expect(usa).toMatchObject({
			eligibilityScope: ELIGIBILITY_SCOPE.RESTRICTED,
			eligibleCountries: ["US"],
		});
		expect(contract?.type).toBe(OPPORTUNITY_TYPE.JOB);
		expect(contract?.job?.employmentType).toBe(EMPLOYMENT_TYPE.CONTRACT);
		expect(flagged?.countries).toEqual(["US"]);
		expect(flagged?.title).toContain("Indiana & Kentucky");
	});

	it("walks configured category feeds within maxPages", async (): Promise<void> => {
		const settings = { feeds: [ALL_JOBS, DESIGN] };
		const both = fakeRun(routes, { settings });
		const one = fakeRun(routes, { settings, maxPages: 1 });

		const bothOutput = await runAdapter(weWorkRemotelyAdapter, both);
		await runAdapter(weWorkRemotelyAdapter, one);

		expect(both.requests).toHaveLength(2);
		expect(bothOutput.pages).toBe(2);
		expect(one.requests).toHaveLength(1);
	});
});
