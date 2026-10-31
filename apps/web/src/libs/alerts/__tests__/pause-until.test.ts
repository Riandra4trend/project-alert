import { describe, expect, it } from "vitest";
import {
	isPaused,
	localDateOf,
	pauseDateOf,
	pauseIsoOf,
} from "#/libs/alerts/pause-until.ts";

describe("localDateOf", () => {
	it("pads month and day", (): void => {
		expect(localDateOf(new Date(2026, 0, 5, 12))).toBe("2026-01-05");
	});
});

describe("pauseIsoOf", () => {
	it("returns null for an empty value", (): void => {
		expect(pauseIsoOf("")).toBeNull();
		expect(pauseIsoOf("  ")).toBeNull();
	});

	it("returns null for an unreadable value", (): void => {
		expect(pauseIsoOf("soon")).toBeNull();
	});

	it("converts a date to the end of that local day", (): void => {
		expect(pauseIsoOf("2026-11-03")).toBe(
			new Date(2026, 10, 3, 23, 59, 59, 999).toISOString(),
		);
	});
});

describe("pauseDateOf", () => {
	it("returns empty for null or invalid values", (): void => {
		expect(pauseDateOf(null)).toBe("");
		expect(pauseDateOf("not a date")).toBe("");
	});

	it("round trips with pauseIsoOf", (): void => {
		expect(pauseDateOf(pauseIsoOf("2026-11-03"))).toBe("2026-11-03");
	});
});

describe("isPaused", () => {
	const now = new Date("2026-10-25T10:00:00.000Z");

	it("is false without a date or with a past date", (): void => {
		expect(isPaused(null, now)).toBe(false);
		expect(isPaused("2026-10-24T10:00:00.000Z", now)).toBe(false);
	});

	it("is true for a future date", (): void => {
		expect(isPaused("2026-10-26T10:00:00.000Z", now)).toBe(true);
	});
});
