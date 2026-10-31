import { CURRENCY, OPPORTUNITY_TYPE, REMOTE_TYPE } from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	EMPTY_LISTING_DRAFT,
	fromListingDraft,
	toggleSkill,
	toListingDraft,
} from "#/libs/opportunity/listing-draft.ts";

describe("listing filter draft", () => {
	it("turns applied filters into editable strings", (): void => {
		expect(
			toListingDraft({
				type: OPPORTUNITY_TYPE.JOB,
				minCompensation: 50_000,
				skills: ["react"],
				country: undefined,
			}),
		).toEqual({
			skills: ["react"],
			type: OPPORTUNITY_TYPE.JOB,
			minCompensation: "50000",
		});
		expect(toListingDraft({})).toEqual(EMPTY_LISTING_DRAFT);
	});

	it("parses valid values and drops blank or invalid ones", (): void => {
		expect(
			fromListingDraft({
				skills: [],
				remote: REMOTE_TYPE.REMOTE,
				minCompensation: "60000",
				currency: CURRENCY.EUR,
				organization: "  Acme ",
				country: "de",
				postedWithinDays: "500",
				type: "spaceship",
				region: "",
			}),
		).toEqual({
			remote: REMOTE_TYPE.REMOTE,
			minCompensation: 60_000,
			currency: CURRENCY.EUR,
			organization: "Acme",
			country: "DE",
		});
		expect(fromListingDraft({ skills: ["go"] })).toEqual({ skills: ["go"] });
	});

	it("toggles skills within the limit", (): void => {
		expect(toggleSkill(["go"], "go", 2)).toEqual([]);
		expect(toggleSkill(["go"], "rust", 2)).toEqual(["go", "rust"]);
		expect(toggleSkill(["go", "rust"], "c", 2)).toEqual(["go", "rust"]);
	});
});
