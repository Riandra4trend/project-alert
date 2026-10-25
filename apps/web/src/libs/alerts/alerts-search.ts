import {
	notificationStatusSchema,
	OPPORTUNITY_TYPE,
	opportunityTypeSchema,
	type TMatchListInput,
	type TNotificationListInput,
	type TNotificationStatus,
	type TOpportunityType,
} from "@app/schemas";
import { match } from "ts-pattern";
import { z } from "zod";

export const ALERTS_TAB = {
	MATCHES: "matches",
	HISTORY: "history",
	SETTINGS: "settings",
} as const;
export type TAlertsTab = (typeof ALERTS_TAB)[keyof typeof ALERTS_TAB];

export const MATCH_TYPE_FILTER = {
	ALL: "all",
	JOB: OPPORTUNITY_TYPE.JOB,
	PROJECT: OPPORTUNITY_TYPE.FREELANCE_PROJECT,
} as const;
export type TMatchTypeFilter =
	(typeof MATCH_TYPE_FILTER)[keyof typeof MATCH_TYPE_FILTER];

export const ALERTS_PAGE_SIZE = 20;

export const alertsSearchSchema = z.object({
	tab: z.enum(ALERTS_TAB).optional(),
	page: z.coerce.number().int().min(1).optional(),
	type: opportunityTypeSchema.optional(),
	status: notificationStatusSchema.optional(),
});
export type TAlertsSearch = z.infer<typeof alertsSearchSchema>;

export const alertsTabOf = (value: string): TAlertsTab =>
	match(value)
		.with(ALERTS_TAB.HISTORY, (): TAlertsTab => ALERTS_TAB.HISTORY)
		.with(ALERTS_TAB.SETTINGS, (): TAlertsTab => ALERTS_TAB.SETTINGS)
		.otherwise((): TAlertsTab => ALERTS_TAB.MATCHES);

export const typeFilterOf = (
	type: TOpportunityType | undefined,
): TMatchTypeFilter => type ?? MATCH_TYPE_FILTER.ALL;

export const typeOfFilter = (
	filter: TMatchTypeFilter,
): TOpportunityType | undefined =>
	match(filter)
		.with(MATCH_TYPE_FILTER.ALL, (): undefined => undefined)
		.otherwise((type): TOpportunityType => type);

export const toMatchListInput = (search: TAlertsSearch): TMatchListInput => ({
	page: search.page ?? 1,
	pageSize: ALERTS_PAGE_SIZE,
	type: search.type,
});

export const toHistoryInput = (
	search: TAlertsSearch,
): TNotificationListInput => ({
	page: search.page ?? 1,
	pageSize: ALERTS_PAGE_SIZE,
	status: search.status,
});

export const pageCount = (total: number, pageSize: number): number =>
	Math.max(1, Math.ceil(total / pageSize));

export const statusOf = (
	value: string | undefined,
): TNotificationStatus | undefined => {
	const parsed = notificationStatusSchema.safeParse(value);
	return parsed.success ? parsed.data : undefined;
};
