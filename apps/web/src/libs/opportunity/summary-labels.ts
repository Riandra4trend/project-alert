import { OPPORTUNITY_UI_MESSAGE, REMOTE_TYPE_LABEL } from "@app/messages";
import {
	COUNTRY_NAME,
	REMOTE_TYPE,
	SKILL_LABEL,
	type TOpportunitySummary,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { match, P } from "ts-pattern";
import { labelOf } from "#/libs/opportunity/filter-options.ts";

const LOCATION_SEPARATOR = " · ";

export const skillLabel = (key: string): string =>
	labelOf(SKILL_LABEL, key, key);

export const countryLabel = (code: string): string =>
	labelOf(COUNTRY_NAME, code, code);

export type TTopSkills = {
	labels: readonly string[];
	more: number;
};

export const topSkills = (
	skills: readonly string[],
	limit: number,
): TTopSkills => ({
	labels: A.map(A.take(skills, limit), skillLabel),
	more: Math.max(0, A.length(skills) - limit),
});

export const locationLabel = (
	summary: Pick<TOpportunitySummary, "remoteType" | "locationText">,
): string => {
	const location = summary.locationText?.trim() ?? "";
	return match({ remote: summary.remoteType, location })
		.with(
			{ remote: REMOTE_TYPE.UNKNOWN, location: "" },
			(): string => OPPORTUNITY_UI_MESSAGE.LOCATION_UNKNOWN,
		)
		.with({ remote: REMOTE_TYPE.UNKNOWN }, (value): string => value.location)
		.with({ location: "" }, (value): string => REMOTE_TYPE_LABEL[value.remote])
		.otherwise(
			(value): string =>
				`${REMOTE_TYPE_LABEL[value.remote]}${LOCATION_SEPARATOR}${value.location}`,
		);
};

export const organizationLabel = (name: string | null): string =>
	match(name?.trim())
		.with(
			P.union(P.nullish, ""),
			(): string => OPPORTUNITY_UI_MESSAGE.ORGANIZATION_UNKNOWN,
		)
		.otherwise((value): string => value);

export type TDatedLabel = {
	label: string;
	date: string;
};

export const listedDate = (
	summary: Pick<TOpportunitySummary, "publishedAt" | "firstSeenAt">,
): TDatedLabel =>
	match(summary.publishedAt)
		.with(
			P.string,
			(date): TDatedLabel => ({
				label: OPPORTUNITY_UI_MESSAGE.POSTED,
				date,
			}),
		)
		.otherwise(
			(): TDatedLabel => ({
				label: OPPORTUNITY_UI_MESSAGE.FIRST_SEEN,
				date: summary.firstSeenAt,
			}),
		);

export const filterCountLabel = (count: number): string =>
	match(count)
		.with(0, (): string => OPPORTUNITY_UI_MESSAGE.SAVED_PAGE.SEARCH_NO_FILTERS)
		.with(
			1,
			(): string => `1 ${OPPORTUNITY_UI_MESSAGE.SAVED_PAGE.SEARCH_FILTER}`,
		)
		.otherwise(
			(): string =>
				`${String(count)} ${OPPORTUNITY_UI_MESSAGE.SAVED_PAGE.SEARCH_FILTERS}`,
		);
