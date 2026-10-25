import { FRESHNESS } from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	freshnessOf,
	isListingLocked,
	listingCutoffOf,
	unlockAtOf,
} from "#/opportunity/domain/opportunity-access.ts";

const NOW = new Date("2026-10-25T12:00:00.000Z");

describe("listing delay window", () => {
	it("has no cutoff without a delay", (): void => {
		expect(listingCutoffOf(NOW, 0)).toBeNull();
		expect(isListingLocked(NOW, null)).toBe(false);
	});

	it("locks records first seen inside the delay window", (): void => {
		const cutoff = listingCutoffOf(NOW, 24);

		expect(cutoff?.toISOString()).toBe("2026-10-24T12:00:00.000Z");
		expect(isListingLocked(new Date("2026-10-25T00:00:00.000Z"), cutoff)).toBe(
			true,
		);
		expect(isListingLocked(new Date("2026-10-24T12:00:00.000Z"), cutoff)).toBe(
			false,
		);
		expect(isListingLocked(new Date("2026-10-20T00:00:00.000Z"), cutoff)).toBe(
			false,
		);
	});

	it("unlocks a record once the delay has passed since it was first seen", (): void => {
		expect(
			unlockAtOf(new Date("2026-10-25T00:00:00.000Z"), 24).toISOString(),
		).toBe("2026-10-26T00:00:00.000Z");
	});
});

describe("freshnessOf", () => {
	it("grades the published date and stays unknown without one", (): void => {
		expect(freshnessOf(new Date("2026-10-25T01:00:00.000Z"), NOW)).toBe(
			FRESHNESS.NEW,
		);
		expect(freshnessOf(new Date("2026-10-21T12:00:00.000Z"), NOW)).toBe(
			FRESHNESS.RECENT,
		);
		expect(freshnessOf(new Date("2026-10-01T12:00:00.000Z"), NOW)).toBe(
			FRESHNESS.OLDER,
		);
		expect(freshnessOf(null, NOW)).toBe(FRESHNESS.UNKNOWN);
	});
});
