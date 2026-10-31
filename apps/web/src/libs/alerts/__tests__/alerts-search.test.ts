import { NOTIFICATION_STATUS, OPPORTUNITY_TYPE } from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	ALERTS_PAGE_SIZE,
	ALERTS_TAB,
	alertsSearchSchema,
	alertsTabOf,
	MATCH_TYPE_FILTER,
	pageCount,
	statusOf,
	toHistoryInput,
	toMatchListInput,
	typeFilterOf,
	typeOfFilter,
} from "#/libs/alerts/alerts-search.ts";

describe("alertsSearchSchema", () => {
	it("coerces the page and keeps known values", (): void => {
		expect(
			alertsSearchSchema.parse({
				tab: ALERTS_TAB.HISTORY,
				page: "3",
				status: NOTIFICATION_STATUS.SENT,
			}),
		).toEqual({
			tab: ALERTS_TAB.HISTORY,
			page: 3,
			status: NOTIFICATION_STATUS.SENT,
		});
	});

	it("rejects an unknown tab", (): void => {
		expect(alertsSearchSchema.safeParse({ tab: "other" }).success).toBe(false);
	});
});

describe("alertsTabOf", () => {
	it("maps known tabs and falls back to matches", (): void => {
		expect(alertsTabOf(ALERTS_TAB.HISTORY)).toBe(ALERTS_TAB.HISTORY);
		expect(alertsTabOf(ALERTS_TAB.SETTINGS)).toBe(ALERTS_TAB.SETTINGS);
		expect(alertsTabOf(ALERTS_TAB.MATCHES)).toBe(ALERTS_TAB.MATCHES);
		expect(alertsTabOf("unknown")).toBe(ALERTS_TAB.MATCHES);
	});
});

describe("type filter", () => {
	it("maps an absent type to all and back", (): void => {
		expect(typeFilterOf(undefined)).toBe(MATCH_TYPE_FILTER.ALL);
		expect(typeOfFilter(MATCH_TYPE_FILTER.ALL)).toBeUndefined();
	});

	it("keeps a concrete type", (): void => {
		expect(typeFilterOf(OPPORTUNITY_TYPE.JOB)).toBe(MATCH_TYPE_FILTER.JOB);
		expect(typeOfFilter(MATCH_TYPE_FILTER.PROJECT)).toBe(
			OPPORTUNITY_TYPE.FREELANCE_PROJECT,
		);
	});
});

describe("list inputs", () => {
	it("builds the match list input with defaults", (): void => {
		expect(toMatchListInput({})).toEqual({
			page: 1,
			pageSize: ALERTS_PAGE_SIZE,
			type: undefined,
		});
		expect(toMatchListInput({ page: 2, type: OPPORTUNITY_TYPE.JOB })).toEqual({
			page: 2,
			pageSize: ALERTS_PAGE_SIZE,
			type: OPPORTUNITY_TYPE.JOB,
		});
	});

	it("builds the history input with defaults", (): void => {
		expect(toHistoryInput({})).toEqual({
			page: 1,
			pageSize: ALERTS_PAGE_SIZE,
			status: undefined,
		});
		expect(
			toHistoryInput({ page: 4, status: NOTIFICATION_STATUS.FAILED }),
		).toEqual({
			page: 4,
			pageSize: ALERTS_PAGE_SIZE,
			status: NOTIFICATION_STATUS.FAILED,
		});
	});
});

describe("pageCount", () => {
	it("never returns less than one page", (): void => {
		expect(pageCount(0, 20)).toBe(1);
		expect(pageCount(20, 20)).toBe(1);
		expect(pageCount(21, 20)).toBe(2);
	});
});

describe("statusOf", () => {
	it("keeps a known status and drops anything else", (): void => {
		expect(statusOf(NOTIFICATION_STATUS.SKIPPED)).toBe(
			NOTIFICATION_STATUS.SKIPPED,
		);
		expect(statusOf(undefined)).toBeUndefined();
		expect(statusOf("other")).toBeUndefined();
	});
});
