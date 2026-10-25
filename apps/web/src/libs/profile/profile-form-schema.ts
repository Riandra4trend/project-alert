import { PROFILE_UI_MESSAGE } from "@app/messages";
import {
	careerProfileFieldsSchema,
	PROFILE_LIMIT,
	profilePreferencesSchema,
	profileRequirementsSchema,
} from "@app/schemas";
import { z } from "zod";
import { alertScopeSchema } from "#/libs/profile/alert-scope.ts";
import { isAmountText, isYearsText } from "#/libs/profile/number-text.ts";

const ERROR = PROFILE_UI_MESSAGE.ERROR;

export const tooLongMessage = (max: number): string =>
	`${ERROR.TOO_LONG} ${String(max)} ${ERROR.CHARACTERS}`;

const amountTextSchema = z.string().refine(isAmountText, {
	error: ERROR.NUMBER,
});

const yearsTextSchema = z.string().refine(isYearsText, {
	error: `${ERROR.YEARS} ${String(PROFILE_LIMIT.YEARS_MAX)}`,
});

export const profileFormSchema = z.object({
	headline: z
		.string()
		.trim()
		.max(PROFILE_LIMIT.HEADLINE_MAX, {
			error: tooLongMessage(PROFILE_LIMIT.HEADLINE_MAX),
		}),
	summary: z
		.string()
		.trim()
		.max(PROFILE_LIMIT.SUMMARY_MAX, {
			error: tooLongMessage(PROFILE_LIMIT.SUMMARY_MAX),
		}),
	skills: careerProfileFieldsSchema.shape.skills,
	seniority: careerProfileFieldsSchema.shape.seniority,
	yearsExperience: yearsTextSchema,
	alertScope: alertScopeSchema,
	matchThreshold: careerProfileFieldsSchema.shape.matchThreshold,
	requirements: profileRequirementsSchema.extend({
		minAnnualSalary: amountTextSchema,
		minProjectBudget: amountTextSchema,
		minHourlyRate: amountTextSchema,
	}),
	preferences: profilePreferencesSchema,
});

export type TProfileFormValues = z.input<typeof profileFormSchema>;
