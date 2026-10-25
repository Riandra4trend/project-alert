import { describe, expect, it } from "vitest";
import {
	browserTimezone,
	initialTimezone,
	SERVER_DEFAULT_TIMEZONE,
	supportedTimezones,
	TIMEZONE_FALLBACK,
	timezoneOptions,
	timezoneOr,
} from "#/libs/alerts/timezone.ts";

const BERLIN = "Europe/Berlin";
const TOKYO = "Asia/Tokyo";

describe("timezoneOr", () => {
	it("falls back for empty values", (): void => {
		expect(timezoneOr(undefined)).toBe(TIMEZONE_FALLBACK);
		expect(timezoneOr(null)).toBe(TIMEZONE_FALLBACK);
		expect(timezoneOr("  ")).toBe(TIMEZONE_FALLBACK);
	});

	it("keeps a real zone", (): void => {
		expect(timezoneOr(BERLIN)).toBe(BERLIN);
	});
});

describe("browserTimezone", () => {
	it("resolves a non-empty zone", (): void => {
		expect(browserTimezone().length).toBeGreaterThan(0);
	});
});

describe("initialTimezone", () => {
	it("uses the browser zone when nothing was chosen", (): void => {
		expect(initialTimezone("", BERLIN)).toBe(BERLIN);
		expect(initialTimezone(SERVER_DEFAULT_TIMEZONE, BERLIN)).toBe(BERLIN);
	});

	it("keeps a stored zone", (): void => {
		expect(initialTimezone(TOKYO, BERLIN)).toBe(TOKYO);
	});
});

describe("supportedTimezones", () => {
	it("reads the list when available", (): void => {
		expect(supportedTimezones({ supportedValuesOf: () => [BERLIN] })).toEqual([
			BERLIN,
		]);
	});

	it("returns nothing when unsupported", (): void => {
		expect(supportedTimezones({})).toEqual([]);
	});
});

describe("timezoneOptions", () => {
	it("always includes the current value", (): void => {
		expect(timezoneOptions(TOKYO, [BERLIN])).toEqual([TOKYO, BERLIN]);
		expect(timezoneOptions(BERLIN, [BERLIN, TOKYO])).toEqual([BERLIN, TOKYO]);
		expect(timezoneOptions(BERLIN, [])).toEqual([BERLIN]);
	});
});
