import { OPPORTUNITY_MESSAGE } from "@app/messages";
import { QUALITY_ISSUE } from "@app/schemas";
import { Effect, Layer } from "effect";
import { describe, expect, it, vi } from "vitest";
import {
	detailRowOf,
	entitlementLayer,
	grantOf,
	opportunityRepoFake,
} from "#/opportunity/application/opportunity-fakes.test-support.ts";
import {
	opportunityGet,
	unlockLabelOf,
} from "#/opportunity/application/opportunity-get.ts";
import {
	OPPORTUNITY_ID,
	USER_ID,
} from "#/opportunity/domain/opportunity-fixtures.test-support.ts";
import { ERROR_TAG } from "#/shared/error-tags.ts";

const NOW = new Date("2026-10-25T12:00:00.000Z");
const MATCH = { score: 80, reasons: [], missingSkills: ["go"] };

describe("opportunityGet", () => {
	it("refuses a record still inside the free delay window and says when it unlocks", async (): Promise<void> => {
		const row = detailRowOf({
			firstSeenAt: new Date("2026-10-25T06:00:00.000Z"),
		});
		const layer = Layer.merge(
			opportunityRepoFake({
				findDetail: vi.fn().mockReturnValue(Effect.succeed(row)),
			}),
			entitlementLayer(grantOf({ listingDelayHours: 24 })),
		);

		const error = await Effect.runPromise(
			Effect.flip(opportunityGet({ id: OPPORTUNITY_ID }, null, NOW)).pipe(
				Effect.provide(layer),
			),
		);

		expect(error._tag).toBe(ERROR_TAG.FORBIDDEN);
		expect(error.message).toBe(
			OPPORTUNITY_MESSAGE.LOCKED_UNTIL(
				unlockLabelOf(new Date("2026-10-26T06:00:00.000Z")),
			),
		);
	});

	it("reports a hidden or missing record as not found", async (): Promise<void> => {
		const layer = Layer.merge(
			opportunityRepoFake({
				findDetail: vi.fn().mockReturnValue(Effect.succeed(null)),
			}),
			entitlementLayer(grantOf()),
		);

		const error = await Effect.runPromise(
			Effect.flip(opportunityGet({ id: OPPORTUNITY_ID }, null, NOW)).pipe(
				Effect.provide(layer),
			),
		);

		expect(error._tag).toBe(ERROR_TAG.NOT_FOUND);
	});

	it("explains the match only when the plan includes explanations", async (): Promise<void> => {
		const row = detailRowOf({
			duplicateOfId: "canonical",
			qualityIssues: [QUALITY_ISSUE.DESCRIPTION_TRUNCATED],
		});
		const matchFor = vi.fn().mockReturnValue(Effect.succeed(MATCH));
		const provenance = vi.fn().mockReturnValue(Effect.succeed([]));
		const repo = opportunityRepoFake({
			findDetail: vi.fn().mockReturnValue(Effect.succeed(row)),
			matchFor,
			provenance,
		});

		const paid = await Effect.runPromise(
			opportunityGet({ id: OPPORTUNITY_ID }, USER_ID, NOW).pipe(
				Effect.provide(
					Layer.merge(
						repo,
						entitlementLayer(
							grantOf({ listingDelayHours: 0, matchExplanations: true }),
						),
					),
				),
			),
		);
		const free = await Effect.runPromise(
			opportunityGet({ id: OPPORTUNITY_ID }, USER_ID, NOW).pipe(
				Effect.provide(
					Layer.merge(
						repo,
						entitlementLayer(grantOf({ listingDelayHours: 0 })),
					),
				),
			),
		);

		expect(paid.match).toEqual(MATCH);
		expect(paid.descriptionTruncated).toBe(true);
		expect(provenance).toHaveBeenCalledWith("canonical");
		expect(free.match).toBeNull();
		expect(matchFor).toHaveBeenCalledTimes(1);
	});
});
