import { ALERTS_UI_MESSAGE } from "@app/messages";
import {
	NOTIFICATION_SKIP_REASON,
	NOTIFICATION_STATUS,
	type TNotificationStatus,
} from "@app/schemas";
import { A, D } from "@mobily/ts-belt";
import { describe, expect, it } from "vitest";
import {
	STATUS_TONE,
	skipReasonText,
	statusLabel,
	statusTone,
} from "#/libs/alerts/history-display.ts";

describe("statusTone", () => {
	it("maps every status", (): void => {
		expect(statusTone(NOTIFICATION_STATUS.SENT)).toBe(STATUS_TONE.POSITIVE);
		expect(statusTone(NOTIFICATION_STATUS.FAILED)).toBe(STATUS_TONE.NEGATIVE);
		expect(statusTone(NOTIFICATION_STATUS.PENDING)).toBe(STATUS_TONE.PROGRESS);
		expect(statusTone(NOTIFICATION_STATUS.QUEUED)).toBe(STATUS_TONE.PROGRESS);
		expect(statusTone(NOTIFICATION_STATUS.SENDING)).toBe(STATUS_TONE.PROGRESS);
		expect(statusTone(NOTIFICATION_STATUS.SKIPPED)).toBe(STATUS_TONE.MUTED);
	});
});

describe("statusLabel", () => {
	it("has a human label for every status", (): void => {
		A.forEach(D.values(NOTIFICATION_STATUS), (status: TNotificationStatus) => {
			expect(statusLabel(status)).not.toBe("");
		});
		expect(statusLabel(NOTIFICATION_STATUS.SENT)).toBe(
			ALERTS_UI_MESSAGE.HISTORY.STATUS_LABEL.sent,
		);
	});
});

describe("skipReasonText", () => {
	it("returns null without a reason", (): void => {
		expect(skipReasonText(null)).toBeNull();
	});

	it("explains every reason in plain words", (): void => {
		A.forEach(D.values(NOTIFICATION_SKIP_REASON), (reason) => {
			expect(skipReasonText(reason)).toContain(
				ALERTS_UI_MESSAGE.HISTORY.SKIP_REASON[reason],
			);
		});
		expect(skipReasonText(NOTIFICATION_SKIP_REASON.PAUSED)).toBe(
			`${ALERTS_UI_MESSAGE.HISTORY.SKIPPED_BECAUSE} ${ALERTS_UI_MESSAGE.HISTORY.SKIP_REASON.paused}`,
		);
	});
});
