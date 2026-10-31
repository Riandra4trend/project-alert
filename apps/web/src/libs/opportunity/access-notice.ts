import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import type { TOpportunityAccess } from "@app/schemas";
import { ORPCError } from "@orpc/client";
import { match } from "ts-pattern";

export const PLAN_ERROR_CODE = {
	FORBIDDEN: "FORBIDDEN",
	NOT_FOUND: "NOT_FOUND",
} as const;

export const isPlanForbidden = (error: unknown): boolean =>
	error instanceof ORPCError && error.code === PLAN_ERROR_CODE.FORBIDDEN;

export const isMissing = (error: unknown): boolean =>
	error instanceof ORPCError && error.code === PLAN_ERROR_CODE.NOT_FOUND;

export const delayNotice = (access: TOpportunityAccess): string | null =>
	match(access)
		.when(
			(value) => value.hiddenCount === 0 || value.delayHours === 0,
			(): null => null,
		)
		.otherwise((value): string => {
			const newer =
				value.hiddenCount === 1
					? OPPORTUNITY_UI_MESSAGE.DELAY_NEWER_ONE
					: OPPORTUNITY_UI_MESSAGE.DELAY_NEWER;
			const hours =
				value.delayHours === 1
					? OPPORTUNITY_UI_MESSAGE.DELAY_HOUR
					: OPPORTUNITY_UI_MESSAGE.DELAY_HOURS;
			return `${String(value.hiddenCount)} ${newer} ${String(value.delayHours)} ${hours}`;
		});
