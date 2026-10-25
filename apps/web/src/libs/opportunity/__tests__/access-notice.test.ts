import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import { ORPCError } from "@orpc/client";
import { describe, expect, it } from "vitest";
import {
	delayNotice,
	isMissing,
	isPlanForbidden,
	PLAN_ERROR_CODE,
} from "#/libs/opportunity/access-notice.ts";

const PLAN = "free";

describe("access notice", () => {
	it("stays quiet when nothing is hidden or there is no delay", (): void => {
		expect(
			delayNotice({ planCode: PLAN, delayHours: 24, hiddenCount: 0 }),
		).toBe(null);
		expect(delayNotice({ planCode: PLAN, delayHours: 0, hiddenCount: 5 })).toBe(
			null,
		);
	});

	it("names the count and the delay with plural forms", (): void => {
		expect(
			delayNotice({ planCode: PLAN, delayHours: 24, hiddenCount: 12 }),
		).toBe(
			`12 ${OPPORTUNITY_UI_MESSAGE.DELAY_NEWER} 24 ${OPPORTUNITY_UI_MESSAGE.DELAY_HOURS}`,
		);
		expect(delayNotice({ planCode: PLAN, delayHours: 1, hiddenCount: 1 })).toBe(
			`1 ${OPPORTUNITY_UI_MESSAGE.DELAY_NEWER_ONE} 1 ${OPPORTUNITY_UI_MESSAGE.DELAY_HOUR}`,
		);
	});

	it("recognises plan and missing errors", (): void => {
		const forbidden = new ORPCError(PLAN_ERROR_CODE.FORBIDDEN);
		const missing = new ORPCError(PLAN_ERROR_CODE.NOT_FOUND);
		expect(isPlanForbidden(forbidden)).toBe(true);
		expect(isPlanForbidden(missing)).toBe(false);
		expect(isPlanForbidden(new Error(PLAN_ERROR_CODE.FORBIDDEN))).toBe(false);
		expect(isMissing(missing)).toBe(true);
		expect(isMissing(forbidden)).toBe(false);
	});
});
