import {
	MATCH_REASON_KIND,
	MATCH_REASON_VALUES_MAX,
	type TMatchReason,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import type {
	TMatchOpportunity,
	TMatchProfile,
} from "#/matching/domain/match-subject.ts";
import {
	containsWord,
	headlineTermsOf,
	lowerAll,
	skillLabelOf,
	skillMentioned,
	textJoined,
} from "#/matching/domain/match-text.ts";
import {
	MATCH_TUNING,
	MATCH_WEIGHTS,
} from "#/matching/domain/match-weights.ts";

export type TSkillPoints = {
	reason: TMatchReason;
	missingSkills: readonly string[];
};

const ratioPoints = (weight: number, hits: number, total: number): number => {
	const denominator = Math.min(total, MATCH_TUNING.SKILL_NORMALIZER_MAX);
	return denominator === 0
		? 0
		: Math.round((weight * Math.min(hits, denominator)) / denominator);
};

const skillLabels = (keys: readonly string[]): string[] => [
	...A.take(A.map(keys, skillLabelOf), MATCH_REASON_VALUES_MAX),
];

const listedSkillPoints = (
	profileSkills: readonly string[],
	opportunitySkills: readonly string[],
): TSkillPoints => {
	const matched = A.filter(opportunitySkills, (skill): boolean =>
		A.includes(profileSkills, skill),
	);
	const missing = A.reject(opportunitySkills, (skill): boolean =>
		A.includes(profileSkills, skill),
	);
	return {
		reason: {
			kind: MATCH_REASON_KIND.SKILLS,
			values: skillLabels(matched),
			points: ratioPoints(
				MATCH_WEIGHTS.SKILLS,
				matched.length,
				opportunitySkills.length,
			),
		},
		missingSkills: skillLabels(missing),
	};
};

const mentionedSkillPoints = (
	profileSkills: readonly string[],
	opportunity: TMatchOpportunity,
): TSkillPoints => {
	const haystack = textJoined([opportunity.title, opportunity.descriptionText]);
	const mentioned = A.filter(profileSkills, (skill): boolean =>
		skillMentioned(haystack, skill),
	);
	return {
		reason: {
			kind: MATCH_REASON_KIND.SKILLS,
			values: skillLabels(mentioned),
			points: ratioPoints(
				MATCH_WEIGHTS.SKILLS * MATCH_TUNING.TEXT_SKILL_FACTOR,
				mentioned.length,
				profileSkills.length,
			),
		},
		missingSkills: [],
	};
};

export const skillPointsOf = (
	profile: TMatchProfile,
	opportunity: TMatchOpportunity,
): TSkillPoints => {
	const profileSkills = A.uniq(lowerAll(profile.skills));
	const opportunitySkills = A.uniq(lowerAll(opportunity.skills));
	return A.isEmpty(opportunitySkills)
		? mentionedSkillPoints(profileSkills, opportunity)
		: listedSkillPoints(profileSkills, opportunitySkills);
};

export const keywordPointsOf = (
	profile: TMatchProfile,
	opportunity: TMatchOpportunity,
): TMatchReason => {
	const terms = A.uniq([
		...lowerAll(profile.preferences.keywords),
		...headlineTermsOf(profile.headline),
	]);
	const title = opportunity.title.toLowerCase();
	const description = opportunity.descriptionText.toLowerCase();
	const inTitle = A.filter(terms, (term): boolean => containsWord(title, term));
	const inDescription = A.filter(
		terms,
		(term): boolean =>
			!A.includes(inTitle, term) && containsWord(description, term),
	);
	const points = Math.min(
		MATCH_WEIGHTS.KEYWORDS,
		inTitle.length * MATCH_TUNING.TITLE_HIT_POINTS +
			inDescription.length * MATCH_TUNING.DESCRIPTION_HIT_POINTS,
	);
	return {
		kind: A.isEmpty(inTitle)
			? MATCH_REASON_KIND.KEYWORDS
			: MATCH_REASON_KIND.TITLE,
		values: [
			...A.take([...inTitle, ...inDescription], MATCH_REASON_VALUES_MAX),
		],
		points,
	};
};
