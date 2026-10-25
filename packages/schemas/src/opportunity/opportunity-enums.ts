import { z } from "zod";

export const OPPORTUNITY_TYPE = {
	JOB: "job",
	FREELANCE_PROJECT: "freelance_project",
} as const;
export type TOpportunityType =
	(typeof OPPORTUNITY_TYPE)[keyof typeof OPPORTUNITY_TYPE];
export const opportunityTypeSchema = z.enum(OPPORTUNITY_TYPE);

export const REMOTE_TYPE = {
	REMOTE: "remote",
	HYBRID: "hybrid",
	ONSITE: "onsite",
	UNKNOWN: "unknown",
} as const;
export type TRemoteType = (typeof REMOTE_TYPE)[keyof typeof REMOTE_TYPE];
export const remoteTypeSchema = z.enum(REMOTE_TYPE);

export const OPPORTUNITY_STATUS = {
	ACTIVE: "active",
	EXPIRED: "expired",
	CLOSED: "closed",
	UNKNOWN: "unknown",
} as const;
export type TOpportunityStatus =
	(typeof OPPORTUNITY_STATUS)[keyof typeof OPPORTUNITY_STATUS];
export const opportunityStatusSchema = z.enum(OPPORTUNITY_STATUS);

export const DATA_QUALITY = {
	COMPLETE: "complete",
	PARTIAL: "partial",
	SUSPECT: "suspect",
} as const;
export type TDataQuality = (typeof DATA_QUALITY)[keyof typeof DATA_QUALITY];
export const dataQualitySchema = z.enum(DATA_QUALITY);

export const QUALITY_ISSUE = {
	MISSING_DESCRIPTION: "missing_description",
	MISSING_ORGANIZATION: "missing_organization",
	MISSING_PUBLISHED_AT: "missing_published_at",
	FUTURE_PUBLISHED_AT: "future_published_at",
	DESCRIPTION_TRUNCATED: "description_truncated",
	COMPENSATION_UNPARSED: "compensation_unparsed",
	COMPENSATION_IMPLAUSIBLE: "compensation_implausible",
	LOCATION_UNPARSED: "location_unparsed",
	APPLY_URL_INVALID: "apply_url_invalid",
} as const;
export type TQualityIssue = (typeof QUALITY_ISSUE)[keyof typeof QUALITY_ISSUE];
export const qualityIssueSchema = z.enum(QUALITY_ISSUE);

export const SENIORITY = {
	INTERN: "intern",
	JUNIOR: "junior",
	MID: "mid",
	SENIOR: "senior",
	LEAD: "lead",
	EXECUTIVE: "executive",
	UNKNOWN: "unknown",
} as const;
export type TSeniority = (typeof SENIORITY)[keyof typeof SENIORITY];
export const senioritySchema = z.enum(SENIORITY);

export const EMPLOYMENT_TYPE = {
	FULL_TIME: "full_time",
	PART_TIME: "part_time",
	CONTRACT: "contract",
	TEMPORARY: "temporary",
	INTERNSHIP: "internship",
	UNKNOWN: "unknown",
} as const;
export type TEmploymentType =
	(typeof EMPLOYMENT_TYPE)[keyof typeof EMPLOYMENT_TYPE];
export const employmentTypeSchema = z.enum(EMPLOYMENT_TYPE);

export const COMPENSATION_PERIOD = {
	HOUR: "hour",
	DAY: "day",
	WEEK: "week",
	MONTH: "month",
	YEAR: "year",
	PROJECT: "project",
	UNKNOWN: "unknown",
} as const;
export type TCompensationPeriod =
	(typeof COMPENSATION_PERIOD)[keyof typeof COMPENSATION_PERIOD];
export const compensationPeriodSchema = z.enum(COMPENSATION_PERIOD);

export const PRICING_MODEL = {
	FIXED: "fixed",
	HOURLY: "hourly",
	UNKNOWN: "unknown",
} as const;
export type TPricingModel = (typeof PRICING_MODEL)[keyof typeof PRICING_MODEL];
export const pricingModelSchema = z.enum(PRICING_MODEL);

export const ELIGIBILITY_SCOPE = {
	WORLDWIDE: "worldwide",
	RESTRICTED: "restricted",
	UNKNOWN: "unknown",
} as const;
export type TEligibilityScope =
	(typeof ELIGIBILITY_SCOPE)[keyof typeof ELIGIBILITY_SCOPE];
export const eligibilityScopeSchema = z.enum(ELIGIBILITY_SCOPE);

export const VISA_SPONSORSHIP = {
	YES: "yes",
	NO: "no",
	UNKNOWN: "unknown",
} as const;
export type TVisaSponsorship =
	(typeof VISA_SPONSORSHIP)[keyof typeof VISA_SPONSORSHIP];
export const visaSponsorshipSchema = z.enum(VISA_SPONSORSHIP);

export const FRESHNESS = {
	NEW: "new",
	RECENT: "recent",
	OLDER: "older",
	UNKNOWN: "unknown",
} as const;
export type TFreshness = (typeof FRESHNESS)[keyof typeof FRESHNESS];
export const freshnessSchema = z.enum(FRESHNESS);
