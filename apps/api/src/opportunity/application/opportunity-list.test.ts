import { FRESHNESS, opportunityListInputSchema, PLAN_CODE } from "@app/schemas";
import { Effect, Layer } from "effect";
import { describe, expect, it, vi } from "vitest";
import {
	entitlementLayer,
	grantOf,
	opportunityRepoFake,
} from "#/opportunity/application/opportunity-fakes.test-support.ts";
import { opportunityList } from "#/opportunity/application/opportunity-list.ts";
import {
	rowOf,
	USER_ID,
} from "#/opportunity/domain/opportunity-fixtures.test-support.ts";

const NOW = new Date("2026-10-25T12:00:00.000Z");
const INPUT = opportunityListInputSchema.parse({});

describe("opportunityList", () => {
	it("applies the free delay window and reports what it hides", async (): Promise<void> => {
		const list = vi.fn().mockReturnValue(
			Effect.succeed({
				items: [rowOf({ saved: true })],
				total: 1,
				hiddenCount: 7,
			}),
		);
		const layer = Layer.merge(
			opportunityRepoFake({ list }),
			entitlementLayer(grantOf({ listingDelayHours: 24 })),
		);

		const result = await Effect.runPromise(
			opportunityList(INPUT, USER_ID, NOW).pipe(Effect.provide(layer)),
		);

		expect(list).toHaveBeenCalledWith(INPUT, {
			viewerId: USER_ID,
			cutoff: new Date("2026-10-24T12:00:00.000Z"),
			now: NOW,
		});
		expect(result.access).toEqual({
			planCode: PLAN_CODE.FREE,
			delayHours: 24,
			hiddenCount: 7,
		});
		expect(result.total).toBe(1);
		expect(result.items[0]).toMatchObject({
			saved: true,
			freshness: FRESHNESS.UNKNOWN,
			snippet: "Build APIs with us",
		});
	});

	it("lists everything immediately for a plan without delay", async (): Promise<void> => {
		const list = vi
			.fn()
			.mockReturnValue(Effect.succeed({ items: [], total: 0, hiddenCount: 0 }));
		const layer = Layer.merge(
			opportunityRepoFake({ list }),
			entitlementLayer(grantOf({ listingDelayHours: 0 })),
		);

		const result = await Effect.runPromise(
			opportunityList(INPUT, null, NOW).pipe(Effect.provide(layer)),
		);

		expect(list).toHaveBeenCalledWith(INPUT, {
			viewerId: null,
			cutoff: null,
			now: NOW,
		});
		expect(result.access.hiddenCount).toBe(0);
	});
});
