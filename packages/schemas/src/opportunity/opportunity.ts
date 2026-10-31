import { z } from "zod";
import { opportunityMatchInfoSchema } from "../matching/match-reason.ts";
import {
	compensationPeriodSchema,
	dataQualitySchema,
	eligibilityScopeSchema,
	employmentTypeSchema,
	freshnessSchema,
	opportunityStatusSchema,
	opportunityTypeSchema,
	pricingModelSchema,
	qualityIssueSchema,
	remoteTypeSchema,
	senioritySchema,
	visaSponsorshipSchema,
} from "./opportunity-enums.ts";

const dateTimeSchema = z.iso.datetime();

export const CURRENCY_CODE_LENGTH = 3;

export const compensationSchema = z.object({
	min: z.number().nonnegative().nullable(),
	max: z.number().nonnegative().nullable(),
	currency: z.string().length(CURRENCY_CODE_LENGTH).nullable(),
	period: compensationPeriodSchema,
	text: z.string().nullable(),
});
export type TCompensation = z.infer<typeof compensationSchema>;

export const eligibilitySchema = z.object({
	scope: eligibilityScopeSchema,
	countries: z.array(z.string()),
	regions: z.array(z.string()),
	text: z.string().nullable(),
});
export type TEligibility = z.infer<typeof eligibilitySchema>;

export const opportunitySummarySchema = z.object({
	id: z.uuid(),
	type: opportunityTypeSchema,
	title: z.string(),
	organizationName: z.string().nullable(),
	sourceId: z.string(),
	sourceName: z.string(),
	canonicalUrl: z.url(),
	applyUrl: z.url().nullable(),
	publishedAt: dateTimeSchema.nullable(),
	firstSeenAt: dateTimeSchema,
	lastSeenAt: dateTimeSchema,
	freshness: freshnessSchema,
	remoteType: remoteTypeSchema,
	locationText: z.string().nullable(),
	eligibility: eligibilitySchema,
	skills: z.array(z.string()),
	category: z.string().nullable(),
	seniority: senioritySchema,
	compensation: compensationSchema,
	employmentType: employmentTypeSchema.nullable(),
	pricingModel: pricingModelSchema.nullable(),
	status: opportunityStatusSchema,
	quality: dataQualitySchema,
	snippet: z.string(),
	saved: z.boolean(),
});
export type TOpportunitySummary = z.infer<typeof opportunitySummarySchema>;

export const jobDetailSchema = z.object({
	employmentType: employmentTypeSchema,
	salaryAnnualMin: z.number().nonnegative().nullable(),
	salaryAnnualMax: z.number().nonnegative().nullable(),
	visaSponsorship: visaSponsorshipSchema,
	qualifications: z.string().nullable(),
	workAuthorization: z.string().nullable(),
});
export type TJobDetail = z.infer<typeof jobDetailSchema>;

export const projectDetailSchema = z.object({
	pricingModel: pricingModelSchema,
	budgetMin: z.number().nonnegative().nullable(),
	budgetMax: z.number().nonnegative().nullable(),
	hourlyRateMin: z.number().nonnegative().nullable(),
	hourlyRateMax: z.number().nonnegative().nullable(),
	estimatedDuration: z.string().nullable(),
	workload: z.string().nullable(),
	deliverables: z.string().nullable(),
	clientCountry: z.string().nullable(),
	clientRating: z.number().nullable(),
	clientVerified: z.boolean().nullable(),
	proposalDeadline: dateTimeSchema.nullable(),
	engagementType: z.string().nullable(),
	bidCount: z.number().int().nonnegative().nullable(),
});
export type TProjectDetail = z.infer<typeof projectDetailSchema>;

export const opportunityProvenanceSchema = z.object({
	opportunityId: z.uuid(),
	sourceId: z.string(),
	sourceName: z.string(),
	url: z.url(),
	firstSeenAt: dateTimeSchema,
});
export type TOpportunityProvenance = z.infer<
	typeof opportunityProvenanceSchema
>;

export const opportunityDetailSchema = opportunitySummarySchema.extend({
	description: z.string(),
	descriptionTruncated: z.boolean(),
	lastVerifiedAt: dateTimeSchema,
	applicationDeadline: dateTimeSchema.nullable(),
	qualityIssues: z.array(qualityIssueSchema),
	industry: z.string().nullable(),
	tags: z.array(z.string()),
	attribution: z.string().nullable(),
	job: jobDetailSchema.nullable(),
	project: projectDetailSchema.nullable(),
	provenance: z.array(opportunityProvenanceSchema),
	match: opportunityMatchInfoSchema.nullable(),
});
export type TOpportunityDetail = z.infer<typeof opportunityDetailSchema>;

export const opportunityIdInputSchema = z.object({ id: z.uuid() });
export type TOpportunityIdInput = z.infer<typeof opportunityIdInputSchema>;
