import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import {
	ACCESS_METHOD,
	ALERT_FREQUENCY,
	BILLING_INTERVAL,
	DATA_QUALITY,
	MATCH_STATUS,
	NOTIFICATION_CHANNEL,
	NOTIFICATION_KIND,
	NOTIFICATION_SKIP_REASON,
	NOTIFICATION_STATUS,
	OPPORTUNITY_MODERATION,
	OPPORTUNITY_STATUS,
	OPPORTUNITY_TYPE,
	RUN_ERROR_KIND,
	RUN_STATUS,
	RUN_TRIGGER,
	SOURCE_CATEGORY,
	SOURCE_HEALTH,
	SOURCE_STATUS,
	SUBSCRIPTION_STATUS,
} from "@app/schemas";
import { A, D } from "@mobily/ts-belt";
import { describe, expect, it } from "vitest";
import {
	alertFrequencyLabel,
	billingIntervalLabel,
	channelLabel,
	notificationKindLabel,
	notificationStatusLabel,
	skipReasonLabel,
	subscriptionStatusLabel,
} from "#/routes/_authenticated/operations/_utils/notification-labels.ts";
import {
	matchStatusLabel,
	moderationLabel,
	opportunityStatusLabel,
	opportunityTypeLabel,
	qualityLabel,
} from "#/routes/_authenticated/operations/_utils/opportunity-labels.ts";
import {
	runErrorKindLabel,
	runStatusLabel,
	runTriggerLabel,
} from "#/routes/_authenticated/operations/_utils/run-labels.ts";
import {
	accessMethodLabel,
	credentialLabel,
	sourceCategoryLabel,
	sourceHealthLabel,
	sourceStatusLabel,
} from "#/routes/_authenticated/operations/_utils/source-labels.ts";
import {
	notificationStatusTone,
	opportunityStatusTone,
	qualityTone,
	runStatusTone,
	sourceHealthTone,
	sourceStatusTone,
	TONE,
	toneDotClass,
} from "#/routes/_authenticated/operations/_utils/tone.ts";

const CASES: readonly [
	string,
	Record<string, string>,
	(value: never) => string,
][] = [
	["source status", SOURCE_STATUS, sourceStatusLabel],
	["source health", SOURCE_HEALTH, sourceHealthLabel],
	["source category", SOURCE_CATEGORY, sourceCategoryLabel],
	["access method", ACCESS_METHOD, accessMethodLabel],
	["run status", RUN_STATUS, runStatusLabel],
	["run trigger", RUN_TRIGGER, runTriggerLabel],
	["run error kind", RUN_ERROR_KIND, runErrorKindLabel],
	["notification status", NOTIFICATION_STATUS, notificationStatusLabel],
	["skip reason", NOTIFICATION_SKIP_REASON, skipReasonLabel],
	["notification kind", NOTIFICATION_KIND, notificationKindLabel],
	["subscription status", SUBSCRIPTION_STATUS, subscriptionStatusLabel],
	["billing interval", BILLING_INTERVAL, billingIntervalLabel],
	["alert frequency", ALERT_FREQUENCY, alertFrequencyLabel],
	["channel", NOTIFICATION_CHANNEL, channelLabel],
	["opportunity type", OPPORTUNITY_TYPE, opportunityTypeLabel],
	["opportunity status", OPPORTUNITY_STATUS, opportunityStatusLabel],
	["quality", DATA_QUALITY, qualityLabel],
	["match status", MATCH_STATUS, matchStatusLabel],
	["moderation", OPPORTUNITY_MODERATION, moderationLabel],
];

const TONES: readonly [Record<string, string>, (value: never) => string][] = [
	[SOURCE_HEALTH, sourceHealthTone],
	[SOURCE_STATUS, sourceStatusTone],
	[RUN_STATUS, runStatusTone],
	[NOTIFICATION_STATUS, notificationStatusTone],
	[OPPORTUNITY_STATUS, opportunityStatusTone],
	[DATA_QUALITY, qualityTone],
];

describe("operations labels", () => {
	it.each(CASES)("labels every %s value", (_name, values, label): void => {
		A.forEach(D.values(values), (value): void => {
			expect(label(value as never)).not.toBe("");
		});
	});

	it("labels credential states without exposing values", (): void => {
		expect(
			credentialLabel({
				credentialsRequired: false,
				credentialsConfigured: false,
			}),
		).toBe(M.CREDENTIALS_NOT_REQUIRED);
		expect(
			credentialLabel({
				credentialsRequired: true,
				credentialsConfigured: true,
			}),
		).toBe(M.CREDENTIALS_CONFIGURED);
		expect(
			credentialLabel({
				credentialsRequired: true,
				credentialsConfigured: false,
			}),
		).toBe(M.CREDENTIALS_MISSING);
	});
});

describe("operations tones", () => {
	it("maps every status to a known tone with a dot class", (): void => {
		A.forEach(TONES, ([values, tone]): void => {
			A.forEach(D.values(values), (value): void => {
				const resolved = tone(value as never);
				expect(D.values(TONE)).toContain(resolved);
				expect(toneDotClass(resolved as never)).not.toBe("");
			});
		});
	});

	it("marks failing sources negative", (): void => {
		expect(sourceHealthTone(SOURCE_HEALTH.FAILING)).toBe(TONE.NEGATIVE);
	});
});
