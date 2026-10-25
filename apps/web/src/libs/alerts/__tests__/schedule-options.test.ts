import { ALERTS_UI_MESSAGE } from "@app/messages";
import { ALERT_FREQUENCY } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { describe, expect, it } from "vitest";
import {
	dailyCapHint,
	HOUR_OPTIONS,
	hourLabel,
	showsDigestHour,
	showsWeekday,
	WEEKDAY,
	WEEKDAY_OPTIONS,
} from "#/libs/alerts/schedule-options.ts";

describe("hour options", () => {
	it("covers 0 to 23 with padded labels", (): void => {
		expect(A.length(HOUR_OPTIONS)).toBe(24);
		expect(A.head(HOUR_OPTIONS)).toEqual({ value: "0", label: "00:00" });
		expect(A.last(HOUR_OPTIONS)).toEqual({ value: "23", label: "23:00" });
		expect(hourLabel(8)).toBe("08:00");
	});
});

describe("weekday options", () => {
	it("starts on Monday and ends on Sunday as 0", (): void => {
		expect(A.length(WEEKDAY_OPTIONS)).toBe(7);
		expect(A.head(WEEKDAY_OPTIONS)).toEqual({
			value: String(WEEKDAY.MONDAY),
			label: ALERTS_UI_MESSAGE.SETTINGS.WEEKDAY_LABEL.MONDAY,
		});
		expect(A.last(WEEKDAY_OPTIONS)).toEqual({
			value: "0",
			label: ALERTS_UI_MESSAGE.SETTINGS.WEEKDAY_LABEL.SUNDAY,
		});
	});
});

describe("schedule visibility", () => {
	it("shows the digest hour for digests only", (): void => {
		expect(showsDigestHour(ALERT_FREQUENCY.INSTANT)).toBe(false);
		expect(showsDigestHour(ALERT_FREQUENCY.DAILY)).toBe(true);
		expect(showsDigestHour(ALERT_FREQUENCY.WEEKLY)).toBe(true);
	});

	it("shows the weekday for weekly only", (): void => {
		expect(showsWeekday(ALERT_FREQUENCY.WEEKLY)).toBe(true);
		expect(showsWeekday(ALERT_FREQUENCY.DAILY)).toBe(false);
	});
});

describe("dailyCapHint", () => {
	it("mentions the plan cap", (): void => {
		expect(dailyCapHint(25)).toBe(
			`${ALERTS_UI_MESSAGE.SETTINGS.DAILY_CAP_HINT} 25 ${ALERTS_UI_MESSAGE.SETTINGS.DAILY_CAP_UNIT}`,
		);
	});
});
