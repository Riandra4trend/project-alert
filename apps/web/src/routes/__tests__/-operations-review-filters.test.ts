import {
	OPPORTUNITY_MODERATION,
	OPPORTUNITY_STATUS,
	type TOpportunityAdmin,
} from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	availableModerations,
	countReviewFilters,
	DUPLICATES_ONLY,
	duplicatesOf,
	duplicatesValue,
	EMPTY_REVIEW_FILTERS,
	hiddenOf,
	VISIBILITY,
	visibilityValue,
} from "#/routes/_authenticated/operations/review/_utils/review-filters.ts";

const item = (patch: Partial<TOpportunityAdmin>): TOpportunityAdmin =>
	({
		hidden: false,
		status: OPPORTUNITY_STATUS.ACTIVE,
		duplicateOfId: null,
		...patch,
	}) as TOpportunityAdmin;

describe("review filters", () => {
	it("round-trips visibility and duplicate selections", (): void => {
		expect(visibilityValue(true)).toBe(VISIBILITY.HIDDEN);
		expect(visibilityValue(false)).toBe(VISIBILITY.VISIBLE);
		expect(visibilityValue(undefined)).toBeUndefined();
		expect(hiddenOf(VISIBILITY.HIDDEN)).toBe(true);
		expect(hiddenOf(VISIBILITY.VISIBLE)).toBe(false);
		expect(hiddenOf(undefined)).toBeUndefined();
		expect(duplicatesValue(true)).toBe(DUPLICATES_ONLY);
		expect(duplicatesValue(undefined)).toBeUndefined();
		expect(duplicatesOf(DUPLICATES_ONLY)).toBe(true);
		expect(duplicatesOf(undefined)).toBeUndefined();
	});

	it("counts applied filters", (): void => {
		expect(countReviewFilters(EMPTY_REVIEW_FILTERS)).toBe(0);
		expect(
			countReviewFilters({
				...EMPTY_REVIEW_FILTERS,
				hidden: false,
				sourceId: "x",
			}),
		).toBe(2);
	});

	it("offers moderation actions that change state", (): void => {
		expect(availableModerations(item({}))).toEqual([
			OPPORTUNITY_MODERATION.HIDE,
			OPPORTUNITY_MODERATION.MARK_CLOSED,
		]);
		expect(
			availableModerations(
				item({
					hidden: true,
					status: OPPORTUNITY_STATUS.CLOSED,
					duplicateOfId: "11111111-1111-4111-8111-111111111111",
				}),
			),
		).toEqual([
			OPPORTUNITY_MODERATION.UNHIDE,
			OPPORTUNITY_MODERATION.MARK_ACTIVE,
			OPPORTUNITY_MODERATION.UNLINK_DUPLICATE,
		]);
		expect(
			availableModerations(item({ status: OPPORTUNITY_STATUS.EXPIRED })),
		).toEqual([
			OPPORTUNITY_MODERATION.HIDE,
			OPPORTUNITY_MODERATION.MARK_CLOSED,
			OPPORTUNITY_MODERATION.MARK_ACTIVE,
		]);
	});
});
