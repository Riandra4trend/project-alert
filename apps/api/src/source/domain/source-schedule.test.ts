import { SOURCE_STATUS } from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	failureDelayMs,
	nextRunAfterFailure,
	nextRunAfterSuccess,
	SCHEDULE_RULE,
	shouldAutoPause,
	staleRunCutoff,
	statusAfterFailure,
} from "#/source/domain/source-schedule.ts";

const NOW = new Date("2026-10-25T00:00:00Z");
const MINUTE = 60_000;

const delayOf = (at: Date): number => at.getTime() - NOW.getTime();

describe("nextRunAfterSuccess", () => {
	it("stays within plus or minus ten percent of the interval", () => {
		expect(delayOf(nextRunAfterSuccess(NOW, 60, 0))).toBe(54 * MINUTE);
		expect(delayOf(nextRunAfterSuccess(NOW, 60, 0.5))).toBe(60 * MINUTE);
		expect(
			delayOf(nextRunAfterSuccess(NOW, 60, 0.999_999)),
		).toBeLessThanOrEqual(66 * MINUTE);
		expect(delayOf(nextRunAfterSuccess(NOW, 60, 0.999_999))).toBeGreaterThan(
			65 * MINUTE,
		);
	});
});

describe("failureDelayMs", () => {
	it("doubles per consecutive failure", () => {
		expect(failureDelayMs(30, 1)).toBe(60 * MINUTE);
		expect(failureDelayMs(30, 2)).toBe(120 * MINUTE);
		expect(failureDelayMs(30, 3)).toBe(240 * MINUTE);
	});

	it("caps at six hours", () => {
		expect(failureDelayMs(30, 10)).toBe(SCHEDULE_RULE.FAILURE_DELAY_CAP_MS);
		expect(failureDelayMs(60, 50)).toBe(SCHEDULE_RULE.FAILURE_DELAY_CAP_MS);
	});

	it("never retries sooner than the regular interval", () => {
		expect(failureDelayMs(720, 3)).toBe(720 * MINUTE);
	});

	it("applies jitter to the backoff delay", () => {
		const at = nextRunAfterFailure(NOW, 30, 2, 0);
		expect(delayOf(at)).toBe(108 * MINUTE);
	});

	it("resets to the regular interval after a success", () => {
		expect(delayOf(nextRunAfterSuccess(NOW, 30, 0.5))).toBe(30 * MINUTE);
	});
});

describe("auto pause", () => {
	it("pauses at the threshold", () => {
		expect(shouldAutoPause(4, 5)).toBe(false);
		expect(shouldAutoPause(5, 5)).toBe(true);
		expect(statusAfterFailure(SOURCE_STATUS.ACTIVE, 4, 5)).toBe(
			SOURCE_STATUS.ACTIVE,
		);
		expect(statusAfterFailure(SOURCE_STATUS.ACTIVE, 5, 5)).toBe(
			SOURCE_STATUS.PAUSED,
		);
	});

	it("keeps a disabled source disabled", () => {
		expect(statusAfterFailure(SOURCE_STATUS.DISABLED, 9, 5)).toBe(
			SOURCE_STATUS.DISABLED,
		);
	});
});

describe("staleRunCutoff", () => {
	it("is fifteen minutes before now", () => {
		expect(delayOf(staleRunCutoff(NOW))).toBe(-15 * MINUTE);
	});
});
