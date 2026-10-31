import { RUN_STATUS, SOURCE_HEALTH } from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	sourceHealthOf,
	sourceHealthSummary,
} from "#/source/domain/source-health.ts";

describe("sourceHealthOf", () => {
	it("is idle without finished runs", () => {
		expect(sourceHealthOf([], 0)).toBe(SOURCE_HEALTH.IDLE);
		expect(sourceHealthOf([RUN_STATUS.SKIPPED, RUN_STATUS.QUEUED], 0)).toBe(
			SOURCE_HEALTH.IDLE,
		);
	});

	it("is healthy when every recent run succeeded", () => {
		expect(
			sourceHealthOf([RUN_STATUS.SUCCEEDED, RUN_STATUS.SUCCEEDED], 0),
		).toBe(SOURCE_HEALTH.HEALTHY);
	});

	it("is degraded after a partial or isolated failure", () => {
		expect(sourceHealthOf([RUN_STATUS.SUCCEEDED, RUN_STATUS.PARTIAL], 0)).toBe(
			SOURCE_HEALTH.DEGRADED,
		);
		expect(sourceHealthOf([RUN_STATUS.FAILED, RUN_STATUS.SUCCEEDED], 1)).toBe(
			SOURCE_HEALTH.DEGRADED,
		);
	});

	it("is failing with a failure streak", () => {
		expect(sourceHealthOf([RUN_STATUS.FAILED, RUN_STATUS.BLOCKED], 2)).toBe(
			SOURCE_HEALTH.FAILING,
		);
	});
});

describe("sourceHealthSummary", () => {
	it("computes the seven day success rate over finished runs", () => {
		const summary = sourceHealthSummary(
			[
				RUN_STATUS.SUCCEEDED,
				RUN_STATUS.PARTIAL,
				RUN_STATUS.FAILED,
				RUN_STATUS.SKIPPED,
				RUN_STATUS.SUCCEEDED,
			],
			0,
		);
		expect(summary.runs7d).toBe(4);
		expect(summary.successRate7d).toBe(0.75);
	});

	it("reports no success rate without runs", () => {
		expect(sourceHealthSummary([], 0).successRate7d).toBeNull();
	});
});
