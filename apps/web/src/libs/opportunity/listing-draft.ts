import { opportunityFiltersSchema } from "@app/schemas";
import { A, D, S } from "@mobily/ts-belt";
import { match, P } from "ts-pattern";
import { z } from "zod";
import {
	LISTING_FILTER,
	type TListingFilter,
	type TListingFilterValues,
} from "#/libs/opportunity/listing-search.ts";

type TScalarFilter = Exclude<TListingFilter, typeof LISTING_FILTER.SKILLS>;

export type TListingDraft = Partial<Record<TScalarFilter, string>> & {
	skills: readonly string[];
};

const SCALAR_FILTERS: readonly TScalarFilter[] = A.filter(
	D.values(LISTING_FILTER),
	(key): key is TScalarFilter => key !== LISTING_FILTER.SKILLS,
);

const draftSchema = opportunityFiltersSchema.pick({
	type: true,
	skills: true,
	country: true,
	region: true,
	remote: true,
	employmentType: true,
	seniority: true,
	minCompensation: true,
	currency: true,
	organization: true,
	pricingModel: true,
	category: true,
	postedWithinDays: true,
	deadlineWithinDays: true,
});

export const EMPTY_LISTING_DRAFT: TListingDraft = { skills: [] };

export const toListingDraft = (values: TListingFilterValues): TListingDraft =>
	A.reduce(
		SCALAR_FILTERS,
		{ skills: values.skills ?? [] },
		(draft: TListingDraft, key): TListingDraft =>
			match(values[key])
				.with(P.nullish, (): TListingDraft => draft)
				.otherwise(
					(value): TListingDraft => ({ ...draft, [key]: String(value) }),
				),
	);

const accepts = (key: TListingFilter, value: unknown): boolean =>
	match(value)
		.with(P.union(P.nullish, ""), (): boolean => false)
		.with(P.array(), (list): boolean => !A.isEmpty(list))
		.otherwise(
			(present): boolean =>
				z.safeParse(draftSchema.shape[key], present).success,
		);

export const fromListingDraft = (draft: TListingDraft): TListingFilterValues =>
	draftSchema.parse(
		D.filterWithKey(
			D.map(draft, (value) =>
				match(value)
					.with(P.string, (text): string => S.trim(text))
					.otherwise((other) => other),
			),
			(key, value): boolean => accepts(key, value),
		),
	);

export const toggleSkill = (
	skills: readonly string[],
	skill: string,
	max: number,
): readonly string[] =>
	match(A.includes(skills, skill))
		.with(true, (): readonly string[] =>
			A.reject(skills, (item) => item === skill),
		)
		.otherwise((): readonly string[] =>
			A.length(skills) >= max ? skills : A.append(skills, skill),
		);
