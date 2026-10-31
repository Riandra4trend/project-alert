import { OPPORTUNITY_MESSAGE } from "@app/messages";
import { Effect, Layer } from "effect";
import { describe, expect, it, vi } from "vitest";
import {
	entitlementLayer,
	grantOf,
	savedRepoFake,
	savedSearchRepoFake,
} from "#/opportunity/application/opportunity-fakes.test-support.ts";
import { savedOpportunityAdd } from "#/opportunity/application/saved-opportunity-add.ts";
import { savedSearchCreate } from "#/opportunity/application/saved-search-create.ts";
import {
	OPPORTUNITY_ID,
	rowOf,
	SEEN_AT,
	USER_ID,
} from "#/opportunity/domain/opportunity-fixtures.test-support.ts";
import type { TSavedRow } from "#/opportunity/domain/opportunity-saved.ts";
import { ERROR_TAG } from "#/shared/error-tags.ts";

const INPUT = { opportunityId: OPPORTUNITY_ID };
const SAVED: TSavedRow = {
	opportunity: rowOf({ saved: true }),
	note: null,
	savedAt: SEEN_AT,
};

describe("savedOpportunityAdd", () => {
	it("refuses a new save once the plan limit is reached", async (): Promise<void> => {
		const save = vi.fn();
		const layer = Layer.merge(
			savedRepoFake({
				count: vi.fn().mockReturnValue(Effect.succeed(10)),
				save,
			}),
			entitlementLayer(grantOf({ maxSavedOpportunities: 10 })),
		);

		const error = await Effect.runPromise(
			Effect.flip(savedOpportunityAdd(INPUT, USER_ID)).pipe(
				Effect.provide(layer),
			),
		);

		expect(error._tag).toBe(ERROR_TAG.FORBIDDEN);
		expect(error.message).toBe(OPPORTUNITY_MESSAGE.SAVED_LIMIT(10));
		expect(save).not.toHaveBeenCalled();
	});

	it("saves without counting when the plan is unlimited", async (): Promise<void> => {
		const count = vi.fn();
		const find = vi
			.fn()
			.mockReturnValueOnce(Effect.succeed(null))
			.mockReturnValueOnce(Effect.succeed(SAVED));
		const layer = Layer.merge(
			savedRepoFake({ count, find }),
			entitlementLayer(grantOf({ maxSavedOpportunities: null })),
		);

		const result = await Effect.runPromise(
			savedOpportunityAdd(INPUT, USER_ID).pipe(Effect.provide(layer)),
		);

		expect(count).not.toHaveBeenCalled();
		expect(result.opportunity.saved).toBe(true);
	});

	it("is idempotent for an already saved record even at the limit", async (): Promise<void> => {
		const save = vi.fn().mockReturnValue(Effect.succeed(undefined));
		const layer = Layer.merge(
			savedRepoFake({
				find: vi.fn().mockReturnValue(Effect.succeed(SAVED)),
				count: vi.fn().mockReturnValue(Effect.succeed(10)),
				save,
			}),
			entitlementLayer(grantOf({ maxSavedOpportunities: 10 })),
		);

		await Effect.runPromise(
			savedOpportunityAdd(INPUT, USER_ID).pipe(Effect.provide(layer)),
		);

		expect(save).toHaveBeenCalledWith(INPUT, USER_ID);
	});

	it("reports a hidden or missing record as not found", async (): Promise<void> => {
		const layer = Layer.merge(
			savedRepoFake({
				isAvailable: vi.fn().mockReturnValue(Effect.succeed(false)),
			}),
			entitlementLayer(grantOf()),
		);

		const error = await Effect.runPromise(
			Effect.flip(savedOpportunityAdd(INPUT, USER_ID)).pipe(
				Effect.provide(layer),
			),
		);

		expect(error._tag).toBe(ERROR_TAG.NOT_FOUND);
	});
});

describe("savedSearchCreate", () => {
	const input = { name: "Remote rust", filters: {} };

	it("enforces the saved search limit", async (): Promise<void> => {
		const create = vi.fn();
		const layer = Layer.merge(
			savedSearchRepoFake({
				count: vi.fn().mockReturnValue(Effect.succeed(1)),
				create,
			}),
			entitlementLayer(grantOf({ maxSavedSearches: 1 })),
		);

		const error = await Effect.runPromise(
			Effect.flip(savedSearchCreate(input, USER_ID)).pipe(
				Effect.provide(layer),
			),
		);

		expect(error.message).toBe(OPPORTUNITY_MESSAGE.SEARCH_LIMIT(1));
		expect(create).not.toHaveBeenCalled();
	});

	it("explains when saved searches are not part of the plan", async (): Promise<void> => {
		const layer = Layer.merge(
			savedSearchRepoFake({}),
			entitlementLayer(grantOf({ maxSavedSearches: 0 })),
		);

		const error = await Effect.runPromise(
			Effect.flip(savedSearchCreate(input, USER_ID)).pipe(
				Effect.provide(layer),
			),
		);

		expect(error.message).toBe(OPPORTUNITY_MESSAGE.SEARCH_UNAVAILABLE);
	});
});
