import { SOURCE_MESSAGE } from "@app/messages";
import {
	COMPENSATION_PERIOD,
	ELIGIBILITY_SCOPE,
	OPPORTUNITY_TYPE,
	PRICING_MODEL,
} from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	fakeRun,
	fixture,
	requestedUrls,
	runAdapter,
} from "#/source/infrastructure/adapters/adapter-test-support.ts";
import { hnFreelancerAdapter } from "#/source/infrastructure/adapters/hn-freelancer-adapter.ts";
import { hnRoutes } from "#/source/infrastructure/adapters/hn-test-routes.ts";
import { hnItemUrl } from "#/source/infrastructure/adapters/hn-thread.ts";

const THREAD_ID = 45438502;
const SEEKING_ID = 45999999;
const wideWindow = { settings: { maxThreadAgeDays: 400 } };

const routesWithSeekingFreelancer = (): Readonly<Record<string, string>> => {
	const thread = JSON.parse(fixture("hn-freelancer-thread.json"));
	return {
		...hnRoutes(),
		[hnItemUrl(THREAD_ID)]: JSON.stringify({
			...thread,
			kids: [...thread.kids, SEEKING_ID],
		}),
		[hnItemUrl(SEEKING_ID)]: JSON.stringify({
			id: SEEKING_ID,
			parent: THREAD_ID,
			type: "comment",
			time: 1759400000,
			text: "SEEKING FREELANCER | Remote (EU) | React Native developer for a 3 month MVP | $50-70&#x2F;hr<p>We need help shipping an app.",
		}),
	};
};

describe("hnFreelancerAdapter", () => {
	it("returns zero items with a warning when no thread is within the window", async (): Promise<void> => {
		const run = fakeRun(hnRoutes(), {});
		const output = await runAdapter(hnFreelancerAdapter, run);

		expect(output.drafts).toEqual([]);
		expect(output.warnings).toEqual([SOURCE_MESSAGE.ADAPTER_NO_CURRENT_THREAD]);
		expect(requestedUrls(run.requests)).not.toContain(hnItemUrl(THREAD_ID));
	});

	it("ignores SEEKING WORK and ingests SEEKING FREELANCER posts", async (): Promise<void> => {
		const run = fakeRun(routesWithSeekingFreelancer(), wideWindow);
		const output = await runAdapter(hnFreelancerAdapter, run);

		expect(output.invalid).toBe(0);
		expect(output.drafts).toHaveLength(1);
		expect(output.drafts[0]).toMatchObject({
			type: OPPORTUNITY_TYPE.FREELANCE_PROJECT,
			sourceOpportunityId: String(SEEKING_ID),
			title: "React Native developer for a 3 month MVP",
			organizationName: null,
			eligibilityScope: ELIGIBILITY_SCOPE.RESTRICTED,
			eligibleRegions: ["eu"],
			compensation: { min: 50, max: 70, period: COMPENSATION_PERIOD.HOUR },
			job: null,
		});
		expect(output.drafts[0]?.project).toMatchObject({
			pricingModel: PRICING_MODEL.HOURLY,
			hourlyRateMin: 50,
			hourlyRateMax: 70,
		});
	});
});
