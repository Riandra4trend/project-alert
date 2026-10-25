import {
	OPPORTUNITY_STATUS,
	OPPORTUNITY_TYPE,
	type TOpportunityStatus,
	type TOpportunityType,
} from "@app/schemas";

export const OPPORTUNITY_TTL_DAYS: Readonly<Record<TOpportunityType, number>> =
	{
		[OPPORTUNITY_TYPE.JOB]: 45,
		[OPPORTUNITY_TYPE.FREELANCE_PROJECT]: 14,
	};

export const EXPIRABLE_STATUSES: readonly TOpportunityStatus[] = [
	OPPORTUNITY_STATUS.ACTIVE,
	OPPORTUNITY_STATUS.UNKNOWN,
];

export const HIDDEN_STATUSES: readonly TOpportunityStatus[] = [
	OPPORTUNITY_STATUS.CLOSED,
	OPPORTUNITY_STATUS.EXPIRED,
];
