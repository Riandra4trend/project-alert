import { OPPORTUNITY_MODERATION, OPPORTUNITY_STATUS } from "@app/schemas";
import { describe, expect, it } from "vitest";
import { rowOf } from "#/opportunity/domain/opportunity-fixtures.test-support.ts";
import { moderationPatchOf } from "#/opportunity/domain/opportunity-moderation.ts";

const NOW = new Date("2026-10-25T12:00:00.000Z");
const EARLIER = new Date("2026-10-01T00:00:00.000Z");

describe("moderationPatchOf", () => {
	it("hides once and keeps the original hide time", (): void => {
		expect(
			moderationPatchOf(rowOf(), OPPORTUNITY_MODERATION.HIDE, NOW),
		).toEqual({ hiddenAt: NOW });
		expect(
			moderationPatchOf(
				rowOf({ hiddenAt: EARLIER }),
				OPPORTUNITY_MODERATION.HIDE,
				NOW,
			),
		).toEqual({ hiddenAt: EARLIER });
		expect(
			moderationPatchOf(
				rowOf({ hiddenAt: EARLIER }),
				OPPORTUNITY_MODERATION.UNHIDE,
				NOW,
			),
		).toEqual({
			hiddenAt: null,
		});
	});

	it("changes the status and stamps the change only when it differs", (): void => {
		expect(
			moderationPatchOf(rowOf(), OPPORTUNITY_MODERATION.MARK_CLOSED, NOW),
		).toEqual({
			status: OPPORTUNITY_STATUS.CLOSED,
			statusChangedAt: NOW,
		});
		expect(
			moderationPatchOf(rowOf(), OPPORTUNITY_MODERATION.MARK_ACTIVE, NOW),
		).toEqual({});
		expect(
			moderationPatchOf(
				rowOf({ status: OPPORTUNITY_STATUS.EXPIRED }),
				OPPORTUNITY_MODERATION.MARK_ACTIVE,
				NOW,
			),
		).toEqual({ status: OPPORTUNITY_STATUS.ACTIVE, statusChangedAt: NOW });
	});

	it("unlinks a duplicate and refuses a canonical record", (): void => {
		expect(
			moderationPatchOf(
				rowOf({ duplicateOfId: "canonical" }),
				OPPORTUNITY_MODERATION.UNLINK_DUPLICATE,
				NOW,
			),
		).toEqual({ duplicateOfId: null });
		expect(
			moderationPatchOf(rowOf(), OPPORTUNITY_MODERATION.UNLINK_DUPLICATE, NOW),
		).toBeNull();
	});
});
