import { describe, expect, it } from "vitest";
import {
	parseDate,
	type TDateValue,
	toDate,
} from "#/source/domain/normalization/parse-date.ts";

const NOW = new Date("2026-10-25T06:00:00Z");

const iso = (value: TDateValue): string | null =>
	toDate(value)?.toISOString() ?? null;

describe("parseDate", () => {
	it("reads ISO 8601 with and without offsets", (): void => {
		expect(iso("2026-10-24T00:00:02+00:00")).toBe("2026-10-24T00:00:02.000Z");
		expect(iso("2026-10-24T02:00:00+02:00")).toBe("2026-10-24T00:00:00.000Z");
		expect(iso("2026-10-24T10:30:00")).toBe("2026-10-24T10:30:00.000Z");
		expect(iso("2026-10-24T10:30:00.250Z")).toBe("2026-10-24T10:30:00.250Z");
		expect(iso("2026-10-24")).toBe("2026-10-24T00:00:00.000Z");
	});

	it("reads RFC 822 dates", (): void => {
		expect(iso("Sat, 24 Oct 2026 07:31:04 +0000")).toBe(
			"2026-10-24T07:31:04.000Z",
		);
		expect(iso("24 Oct 2026 09:31:04 +0200")).toBe("2026-10-24T07:31:04.000Z");
	});

	it("reads Unix seconds as numbers and digit strings", (): void => {
		expect(iso(1792899612)).toBe("2026-10-25T03:40:12.000Z");
		expect(iso("1792899612")).toBe("2026-10-25T03:40:12.000Z");
	});

	it("returns null for invalid input", (): void => {
		expect(iso("yesterday")).toBeNull();
		expect(iso("2026-13-45T99:00:00")).toBeNull();
		expect(iso(null)).toBeNull();
		expect(iso(undefined)).toBeNull();
		expect(iso(Number.NaN)).toBeNull();
		expect(iso(42)).toBeNull();
	});

	it("rejects dates more than one day in the future", (): void => {
		expect(parseDate("2026-10-27T06:00:00Z", NOW)).toEqual({
			date: null,
			future: true,
		});
		expect(parseDate("2026-10-25T20:00:00Z", NOW)).toEqual({
			date: new Date("2026-10-25T20:00:00Z"),
			future: false,
		});
		expect(parseDate(null, NOW)).toEqual({ date: null, future: false });
	});
});
