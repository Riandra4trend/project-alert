import { SOURCE_MESSAGE } from "@app/messages";
import {
	COMPENSATION_PERIOD,
	ELIGIBILITY_SCOPE,
	EMPLOYMENT_TYPE,
	REMOTE_TYPE,
} from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	fakeRun,
	requestedUrls,
	runAdapter,
} from "#/source/infrastructure/adapters/adapter-test-support.ts";
import { hnRoutes } from "#/source/infrastructure/adapters/hn-test-routes.ts";
import { hnItemUrl } from "#/source/infrastructure/adapters/hn-thread.ts";
import { hnWhoIsHiringAdapter } from "#/source/infrastructure/adapters/hn-whoishiring-adapter.ts";

const KNOWN_ID = "49924974";

describe("hnWhoIsHiringAdapter", () => {
	it("parses top-level postings and skips known ids before fetching", async (): Promise<void> => {
		const run = fakeRun(hnRoutes(), { concurrency: 2 }, new Set([KNOWN_ID]));
		const output = await runAdapter(hnWhoIsHiringAdapter, run);

		expect(requestedUrls(run.requests)).not.toContain(
			hnItemUrl(Number(KNOWN_ID)),
		);
		expect(output.pages).toBe(1);
		expect(output.invalid).toBe(0);
		expect(output.warnings).toEqual([]);
		expect(output.drafts).toHaveLength(3);

		const [futo, prairie, give] = output.drafts;
		expect(futo).toMatchObject({
			sourceOpportunityId: "49926618",
			canonicalUrl: "https://news.ycombinator.com/item?id=49926618",
			organizationName: "FUTO",
			title: "FUTO",
			locationText: "Austin, TX",
			eligibilityScope: ELIGIBILITY_SCOPE.WORLDWIDE,
			remoteType: REMOTE_TYPE.REMOTE,
		});
		expect(futo?.job?.employmentType).toBe(EMPLOYMENT_TYPE.FULL_TIME);
		expect(JSON.stringify(futo?.sourceMetadata)).not.toContain("futohq");
		expect(prairie).toMatchObject({
			organizationName: "PrairieLearn",
			title: "Full-Stack Software Engineer",
			eligibilityScope: ELIGIBILITY_SCOPE.RESTRICTED,
			eligibleCountries: ["US"],
		});
		expect(give?.title).toBe("Senior Software Engineer");
		expect(give?.compensation).toMatchObject({
			min: 181000,
			max: 181000,
			currency: null,
			period: COMPENSATION_PERIOD.YEAR,
		});
	});

	it("stops at maxRecords", async (): Promise<void> => {
		const run = fakeRun(hnRoutes(), { maxRecords: 2 });
		const output = await runAdapter(hnWhoIsHiringAdapter, run);

		expect(run.requests).toHaveLength(4);
		expect(output.drafts).toHaveLength(2);
	});

	it("returns nothing with a warning when the newest thread is too old", async (): Promise<void> => {
		const run = fakeRun(hnRoutes(), { settings: { maxThreadAgeDays: 10 } });
		const output = await runAdapter(hnWhoIsHiringAdapter, run);

		expect(output.drafts).toEqual([]);
		expect(output.pages).toBe(0);
		expect(output.warnings).toEqual([SOURCE_MESSAGE.ADAPTER_NO_CURRENT_THREAD]);
		expect(run.requests).toHaveLength(2);
	});
});
