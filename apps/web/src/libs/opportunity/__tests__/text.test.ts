import { describe, expect, it } from "vitest";
import { toParagraphs } from "#/libs/opportunity/paragraphs.ts";
import { daysUntil, formatRelative } from "#/libs/opportunity/relative-date.ts";

const NOW = new Date("2026-10-25T12:00:00.000Z");

describe("toParagraphs", () => {
	it("splits on blank lines and tidies whitespace", (): void => {
		expect(
			toParagraphs("First  line\r\nstill first\r\n\r\n\n  Second\t para  "),
		).toEqual(["First line\nstill first", "Second para"]);
	});

	it("returns nothing for blank text", (): void => {
		expect(toParagraphs(" \n\n ")).toEqual([]);
	});
});

describe("formatRelative", () => {
	it("picks a unit that fits the distance", (): void => {
		expect(formatRelative("2026-10-25T11:58:00.000Z", NOW)).toBe(
			"2 minutes ago",
		);
		expect(formatRelative("2026-10-25T09:00:00.000Z", NOW)).toBe("3 hours ago");
		expect(formatRelative("2026-10-24T12:00:00.000Z", NOW)).toBe("yesterday");
		expect(formatRelative("2026-10-11T12:00:00.000Z", NOW)).toBe("2 weeks ago");
		expect(formatRelative("2026-07-25T12:00:00.000Z", NOW)).toBe(
			"3 months ago",
		);
		expect(formatRelative("2024-10-25T12:00:00.000Z", NOW)).toBe("2 years ago");
		expect(formatRelative("2026-10-28T12:00:00.000Z", NOW)).toBe("in 3 days");
	});
});

describe("daysUntil", () => {
	it("rounds up and never goes below zero", (): void => {
		expect(daysUntil("2026-10-26T13:00:00.000Z", NOW)).toBe(2);
		expect(daysUntil("2026-10-20T12:00:00.000Z", NOW)).toBe(0);
	});
});
