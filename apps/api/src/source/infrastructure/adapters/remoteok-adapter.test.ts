import { COMPENSATION_PERIOD, REMOTE_TYPE } from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	fakeRun,
	fixture,
	runAdapter,
} from "#/source/infrastructure/adapters/adapter-test-support.ts";
import { remoteOkAdapter } from "#/source/infrastructure/adapters/remoteok-adapter.ts";

const FEED = "https://remoteok.com/api";
const routes = { [FEED]: fixture("remoteok.json") };

describe("remoteOkAdapter", () => {
	it("skips the legal notice and maps jobs", async (): Promise<void> => {
		const output = await runAdapter(remoteOkAdapter, fakeRun(routes, {}));

		expect(output.drafts).toHaveLength(3);
		expect(output.invalid).toBe(0);
		expect(output.pages).toBe(1);

		const [onebrief, aisles, huzzle] = output.drafts;
		expect(onebrief).toMatchObject({
			sourceOpportunityId: "1137568",
			title: "Solutions Engineer",
			organizationName: "Onebrief",
			canonicalUrl:
				"https://remoteok.com/remote-jobs/remote-solutions-engineer-onebrief-1137568",
			remoteType: REMOTE_TYPE.REMOTE,
			compensation: {
				min: 180000,
				max: 220000,
				currency: null,
				period: COMPENSATION_PERIOD.UNKNOWN,
				text: "180000 - 220000",
			},
		});
		expect(onebrief?.publishedAt?.toISOString()).toBe(
			"2026-10-24T00:00:02.000Z",
		);
		expect(onebrief?.job?.salaryAnnualMin).toBeNull();
		expect(onebrief?.descriptionText).toContain("You\u2019ll");
		expect(onebrief?.descriptionText).not.toContain("\u00e2");
		expect(aisles?.organizationName).toBe("Aisles & Abroad");
		expect(aisles?.compensation).toMatchObject({
			min: null,
			max: null,
			currency: null,
			text: null,
		});
		expect(huzzle?.descriptionText).toContain("40\u201350");
	});

	it("stops at maxRecords", async (): Promise<void> => {
		const output = await runAdapter(
			remoteOkAdapter,
			fakeRun(routes, { maxRecords: 2 }),
		);

		expect(output.drafts).toHaveLength(2);
	});
});
