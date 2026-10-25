import { ACTIVITY_ACTION, ACTIVITY_DETAIL } from "@app/activity";
import { OPPORTUNITY_MODERATION, OPPORTUNITY_STATUS } from "@app/schemas";
import { Effect, Layer } from "effect";
import { describe, expect, it, type Mock, vi } from "vitest";
import { opportunityModerate } from "#/opportunity/application/opportunity-moderate.ts";
import {
	OpportunityAdminRepo,
	type TOpportunityAdminRepo,
	type TOpportunityAdminRepoId,
} from "#/opportunity/domain/opportunity-admin.ts";
import {
	OPPORTUNITY_ID,
	rowOf,
	USER_ID,
} from "#/opportunity/domain/opportunity-fixtures.test-support.ts";
import {
	ActivityRecorder,
	type TActivityRecorderId,
} from "#/shared/activity-recorder.ts";
import { ERROR_TAG } from "#/shared/error-tags.ts";

const NOW = new Date("2026-10-25T12:00:00.000Z");

const layerOf = (
	patch: Partial<TOpportunityAdminRepo>,
	insert: Mock,
): Layer.Layer<TOpportunityAdminRepoId | TActivityRecorderId> =>
	Layer.merge(
		Layer.succeed(
			OpportunityAdminRepo,
			OpportunityAdminRepo.of({
				list: vi.fn(),
				findById: vi.fn().mockReturnValue(Effect.succeed(rowOf())),
				update: vi.fn().mockReturnValue(Effect.succeed(undefined)),
				stats: vi.fn(),
				...patch,
			}),
		),
		Layer.succeed(ActivityRecorder, ActivityRecorder.of({ insert })),
	);

describe("opportunityModerate", () => {
	it("closes a record and records the moderation", async (): Promise<void> => {
		const update = vi.fn().mockReturnValue(Effect.succeed(undefined));
		const insert = vi.fn().mockReturnValue(Effect.succeed(undefined));

		await Effect.runPromise(
			opportunityModerate(
				{ id: OPPORTUNITY_ID, action: OPPORTUNITY_MODERATION.MARK_CLOSED },
				USER_ID,
				NOW,
			).pipe(Effect.provide(layerOf({ update }, insert))),
		);

		expect(update).toHaveBeenCalledWith(OPPORTUNITY_ID, {
			status: OPPORTUNITY_STATUS.CLOSED,
			statusChangedAt: NOW,
		});
		expect(insert).toHaveBeenCalledWith(
			expect.objectContaining({
				action: ACTIVITY_ACTION.OPPORTUNITY_MODERATE,
				resourceId: OPPORTUNITY_ID,
				metadata: expect.objectContaining({
					[ACTIVITY_DETAIL.ACTION]: OPPORTUNITY_MODERATION.MARK_CLOSED,
					[ACTIVITY_DETAIL.STATUS]: OPPORTUNITY_STATUS.CLOSED,
					[ACTIVITY_DETAIL.PREVIOUS_STATUS]: OPPORTUNITY_STATUS.ACTIVE,
				}),
			}),
		);
	});

	it("refuses to unlink a record that is not a duplicate", async (): Promise<void> => {
		const update = vi.fn();
		const insert = vi.fn();

		const error = await Effect.runPromise(
			Effect.flip(
				opportunityModerate(
					{
						id: OPPORTUNITY_ID,
						action: OPPORTUNITY_MODERATION.UNLINK_DUPLICATE,
					},
					USER_ID,
					NOW,
				),
			).pipe(Effect.provide(layerOf({ update }, insert))),
		);

		expect(error._tag).toBe(ERROR_TAG.BAD_REQUEST);
		expect(update).not.toHaveBeenCalled();
		expect(insert).not.toHaveBeenCalled();
	});
});
