import { OPPORTUNITY_UI_MESSAGE, REMOTE_TYPE_LABEL } from "@app/messages";
import { REMOTE_TYPE } from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	countryLabel,
	filterCountLabel,
	listedDate,
	locationLabel,
	organizationLabel,
	skillLabel,
	topSkills,
} from "#/libs/opportunity/summary-labels.ts";

const SEEN = "2026-10-20T00:00:00.000Z";
const PUBLISHED = "2026-10-19T00:00:00.000Z";

describe("summary labels", () => {
	it("labels skills and countries with a raw fallback", (): void => {
		expect(skillLabel("typescript")).toBe("TypeScript");
		expect(skillLabel("zig-ish")).toBe("zig-ish");
		expect(countryLabel("DE")).toBe("Germany");
		expect(countryLabel("XX")).toBe("XX");
	});

	it("takes the top skills and counts the rest", (): void => {
		expect(topSkills(["typescript", "custom", "go"], 2)).toEqual({
			labels: ["TypeScript", "custom"],
			more: 1,
		});
		expect(topSkills([], 3)).toEqual({ labels: [], more: 0 });
	});

	it("describes the location honestly", (): void => {
		expect(
			locationLabel({ remoteType: REMOTE_TYPE.UNKNOWN, locationText: null }),
		).toBe(OPPORTUNITY_UI_MESSAGE.LOCATION_UNKNOWN);
		expect(
			locationLabel({
				remoteType: REMOTE_TYPE.UNKNOWN,
				locationText: " Berlin ",
			}),
		).toBe("Berlin");
		expect(
			locationLabel({ remoteType: REMOTE_TYPE.REMOTE, locationText: "" }),
		).toBe(REMOTE_TYPE_LABEL.remote);
		expect(
			locationLabel({ remoteType: REMOTE_TYPE.HYBRID, locationText: "Paris" }),
		).toBe(`${REMOTE_TYPE_LABEL.hybrid} · Paris`);
	});

	it("names a missing organization", (): void => {
		expect(organizationLabel(null)).toBe(
			OPPORTUNITY_UI_MESSAGE.ORGANIZATION_UNKNOWN,
		);
		expect(organizationLabel(" ")).toBe(
			OPPORTUNITY_UI_MESSAGE.ORGANIZATION_UNKNOWN,
		);
		expect(organizationLabel("Acme")).toBe("Acme");
	});

	it("prefers the publication date over the first seen date", (): void => {
		expect(listedDate({ publishedAt: PUBLISHED, firstSeenAt: SEEN })).toEqual({
			label: OPPORTUNITY_UI_MESSAGE.POSTED,
			date: PUBLISHED,
		});
		expect(listedDate({ publishedAt: null, firstSeenAt: SEEN })).toEqual({
			label: OPPORTUNITY_UI_MESSAGE.FIRST_SEEN,
			date: SEEN,
		});
	});
});

describe("filterCountLabel", () => {
	it("names the number of filters", (): void => {
		const SAVED = OPPORTUNITY_UI_MESSAGE.SAVED_PAGE;
		expect(filterCountLabel(0)).toBe(SAVED.SEARCH_NO_FILTERS);
		expect(filterCountLabel(1)).toBe(`1 ${SAVED.SEARCH_FILTER}`);
		expect(filterCountLabel(3)).toBe(`3 ${SAVED.SEARCH_FILTERS}`);
	});
});
