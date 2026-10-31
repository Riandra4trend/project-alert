import type { TCareerProfile } from "@app/schemas";
import { match, P } from "ts-pattern";
import type { TCareerProfileRecord } from "#/profile/domain/career-profile.ts";
import { profileCompleteness } from "#/profile/domain/profile-completeness.ts";
import { PROFILE_DEFAULTS } from "#/profile/domain/profile-defaults.ts";

export const toCareerProfileDto = (
	record: TCareerProfileRecord | null,
): TCareerProfile =>
	match(record)
		.with(
			P.nullish,
			(): TCareerProfile => ({
				...PROFILE_DEFAULTS,
				completeness: profileCompleteness(PROFILE_DEFAULTS),
				exists: false,
				updatedAt: null,
			}),
		)
		.otherwise(
			(found): TCareerProfile => ({
				headline: found.headline,
				summary: found.summary,
				skills: found.skills,
				seniority: found.seniority,
				yearsExperience: found.yearsExperience,
				opportunityTypes: found.opportunityTypes,
				matchThreshold: found.matchThreshold,
				requirements: found.requirements,
				preferences: found.preferences,
				completeness: profileCompleteness(found),
				exists: true,
				updatedAt: found.updatedAt.toISOString(),
			}),
		);
