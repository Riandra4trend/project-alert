import { formatDate } from "@app/format";
import { DASHBOARD_MESSAGE } from "@app/messages";
import type { TCareerProfile, TSubscriptionSummary } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { match, P } from "ts-pattern";
import {
	hasLiveSubscription,
	isPaidSubscription,
} from "#/libs/subscription/plan-actions.ts";

const COMPLETE = 100;

export const profileNextAction = (profile: TCareerProfile): string | null =>
	match(profile)
		.with({ exists: false }, (): string => DASHBOARD_MESSAGE.PROFILE_CREATE)
		.when(
			(value) => A.isEmpty(value.skills),
			(): string => DASHBOARD_MESSAGE.PROFILE_ADD_SKILLS,
		)
		.with(
			{ headline: P.nullish },
			(): string => DASHBOARD_MESSAGE.PROFILE_ADD_HEADLINE,
		)
		.when(
			(value) => value.completeness < COMPLETE,
			(): string => DASHBOARD_MESSAGE.PROFILE_FINISH,
		)
		.otherwise((): null => null);

export const percentLabel = (value: number): string =>
	`${String(value)}${DASHBOARD_MESSAGE.PERCENT_SUFFIX}`;

export const onOffLabel = (enabled: boolean): string =>
	enabled ? DASHBOARD_MESSAGE.ON : DASHBOARD_MESSAGE.OFF;

export const pausedLabel = (pausedUntil: string | null, now: Date): string =>
	match(pausedUntil)
		.when(
			(value): value is string =>
				value !== null && new Date(value).getTime() > now.getTime(),
			(value): string => formatDate(value),
		)
		.otherwise((): string => DASHBOARD_MESSAGE.NOT_PAUSED);

export const planCallToAction = (
	summary: TSubscriptionSummary,
): string | null =>
	match(summary)
		.when(isPaidSubscription, (): null => null)
		.when(
			(value) => value.trialAvailable && !hasLiveSubscription(value),
			(): string => DASHBOARD_MESSAGE.START_TRIAL,
		)
		.otherwise((): string => DASHBOARD_MESSAGE.UPGRADE);
