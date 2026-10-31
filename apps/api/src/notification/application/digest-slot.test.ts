import { ALERT_FREQUENCY } from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	DIGEST_SCHEDULE_FALLBACK,
	digestSlotOf,
	localPartsOf,
	type TDigestSchedule,
} from "#/notification/application/digest-slot.ts";

const daily = (overrides: Partial<TDigestSchedule>): TDigestSchedule => ({
	...DIGEST_SCHEDULE_FALLBACK,
	...overrides,
});

describe("localPartsOf", () => {
	it("reads the local date, hour and weekday of a time zone", (): void => {
		const at = new Date("2026-10-25T23:30:00Z");

		expect(localPartsOf(at, "UTC")).toMatchObject({
			date: "2026-10-25",
			hour: 23,
			weekday: 0,
		});
		expect(localPartsOf(at, "Asia/Tokyo")).toMatchObject({
			date: "2026-10-26",
			hour: 8,
			weekday: 1,
		});
	});

	it("computes the ISO week including year boundaries", (): void => {
		expect(localPartsOf(new Date("2027-01-01T12:00:00Z"), "UTC").isoWeek).toBe(
			"2026-W53",
		);
		expect(localPartsOf(new Date("2026-10-26T12:00:00Z"), "UTC").isoWeek).toBe(
			"2026-W44",
		);
	});
});

describe("digestSlotOf", () => {
	it("waits until the local digest hour", (): void => {
		const schedule = daily({ timezone: "America/New_York", digestHour: 8 });

		expect(digestSlotOf(schedule, new Date("2026-10-25T11:59:00Z"))).toBeNull();
		expect(digestSlotOf(schedule, new Date("2026-10-25T12:00:00Z"))).toBe(
			"daily:2026-10-25",
		);
	});

	it("uses the local date across the UTC day boundary", (): void => {
		const schedule = daily({ timezone: "Asia/Tokyo", digestHour: 8 });

		expect(digestSlotOf(schedule, new Date("2026-10-25T23:30:00Z"))).toBe(
			"daily:2026-10-26",
		);
	});

	it("sends only once per daily slot", (): void => {
		const now = new Date("2026-10-25T15:00:00Z");

		expect(
			digestSlotOf(
				daily({ lastDigestAt: new Date("2026-10-25T09:00:00Z") }),
				now,
			),
		).toBeNull();
		expect(
			digestSlotOf(
				daily({ lastDigestAt: new Date("2026-10-24T09:00:00Z") }),
				now,
			),
		).toBe("daily:2026-10-25");
	});

	it("runs weekly digests only on the chosen weekday, once per ISO week", (): void => {
		const weekly = daily({
			frequency: ALERT_FREQUENCY.WEEKLY,
			digestWeekday: 1,
			digestHour: 9,
		});
		const monday = new Date("2026-10-26T10:00:00Z");

		expect(digestSlotOf(weekly, new Date("2026-10-25T10:00:00Z"))).toBeNull();
		expect(digestSlotOf(weekly, monday)).toBe("weekly:2026-W44");
		expect(
			digestSlotOf(
				{ ...weekly, lastDigestAt: new Date("2026-10-26T09:05:00Z") },
				monday,
			),
		).toBeNull();
		expect(
			digestSlotOf(
				{ ...weekly, lastDigestAt: new Date("2026-10-19T09:05:00Z") },
				monday,
			),
		).toBe("weekly:2026-W44");
	});

	it("treats instant users with leftovers like daily", (): void => {
		expect(
			digestSlotOf(
				daily({ frequency: ALERT_FREQUENCY.INSTANT }),
				new Date("2026-10-25T09:00:00Z"),
			),
		).toBe("daily:2026-10-25");
	});

	it("falls back to UTC for an invalid stored time zone", (): void => {
		expect(
			digestSlotOf(
				daily({ timezone: "Not/AZone" }),
				new Date("2026-10-25T09:00:00Z"),
			),
		).toBe("daily:2026-10-25");
	});
});
