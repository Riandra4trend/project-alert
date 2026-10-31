import { presentOnly } from "#/source/domain/normalization/present.ts";
import { A } from "@mobily/ts-belt";
import {
	ELIGIBILITY_SCOPE,
	OPPORTUNITY_STATUS,
	QUALITY_ISSUE,
	SKILL_CUSTOM_MAX,
	type TQualityIssue,
} from "@app/schemas";
import { match } from "ts-pattern";
import type { TOpportunityDraft } from "#/opportunity/index.ts";
import {
	canonicalUrl,
	isWebUrl,
} from "#/source/domain/normalization/canonical-url.ts";
import { deriveCategory } from "#/source/domain/normalization/category.ts";
import {
	jobBlockOf,
	projectBlockOf,
} from "#/source/domain/normalization/draft-blocks.ts";
import {
	DESCRIPTION_FORMAT,
	type TDraftInput,
} from "#/source/domain/normalization/draft-input.ts";
import { fixMojibake } from "#/source/domain/normalization/fix-mojibake.ts";
import {
	htmlToText,
	inlineText,
	normalizePlainText,
	type TNormalizedText,
} from "#/source/domain/normalization/html-to-text.ts";
import { parsePlaces } from "#/source/domain/normalization/location.ts";
import { parseDate, toDate } from "#/source/domain/normalization/parse-date.ts";
import { foldText } from "#/source/domain/normalization/phrase-match.ts";
import { assessQuality } from "#/source/domain/normalization/quality.ts";
import { resolveSeniority } from "#/source/domain/normalization/seniority.ts";
import {
	extractSkills,
	skillFromTag,
} from "#/source/domain/normalization/skills.ts";

const LINE_BREAK = "\n";

const cleanInline = (value: string | null): string | null => {
	const text = value === null ? "" : inlineText(fixMojibake(value));
	return text.length === 0 ? null : text;
};

const descriptionOf = (input: TDraftInput): TNormalizedText =>
	match(input.descriptionFormat)
		.with(
			DESCRIPTION_FORMAT.HTML,
			(): TNormalizedText => htmlToText(fixMojibake(input.description)),
		)
		.with(
			DESCRIPTION_FORMAT.TEXT,
			(): TNormalizedText => normalizePlainText(fixMojibake(input.description)),
		)
		.exhaustive();

const customSkills = (names: readonly string[]): readonly string[] =>
	A.filter(
		A.map(names, (name): string => foldText(inlineText(name))),
		(name): boolean =>
			name.length > 0 &&
			name.length <= SKILL_CUSTOM_MAX &&
			skillFromTag(name) === null,
	);

const issueWhen = (
	condition: boolean,
	issue: TQualityIssue,
): readonly TQualityIssue[] => (condition ? [issue] : []);

const assemble = (
	input: TDraftInput,
	canonical: string,
	title: string,
	now: Date,
): TOpportunityDraft => {
	const description = descriptionOf(input);
	const organizationName = cleanInline(input.organizationName);
	const published = parseDate(input.publishedAt, now);
	const deadline = toDate(input.deadline);
	const rawApply = input.applyUrl?.trim() ?? "";
	const applyUrl = isWebUrl(rawApply) ? rawApply : null;
	const locationText = cleanInline(input.locationText);
	const countries = parsePlaces(locationText ?? "").countries;
	const placeUnparsed =
		(locationText !== null || input.eligibility.text !== null) &&
		A.isEmpty(countries) &&
		input.eligibility.scope === ELIGIBILITY_SCOPE.UNKNOWN;
	const qualityIssues = A.uniq([
		...issueWhen(
			description.text.length === 0,
			QUALITY_ISSUE.MISSING_DESCRIPTION,
		),
		...issueWhen(description.truncated, QUALITY_ISSUE.DESCRIPTION_TRUNCATED),
		...issueWhen(organizationName === null, QUALITY_ISSUE.MISSING_ORGANIZATION),
		...issueWhen(
			published.date === null && !published.future,
			QUALITY_ISSUE.MISSING_PUBLISHED_AT,
		),
		...issueWhen(published.future, QUALITY_ISSUE.FUTURE_PUBLISHED_AT),
		...issueWhen(
			rawApply.length > 0 && applyUrl === null,
			QUALITY_ISSUE.APPLY_URL_INVALID,
		),
		...issueWhen(placeUnparsed, QUALITY_ISSUE.LOCATION_UNPARSED),
		...input.compensation.issues,
	]);
	return {
		type: input.type,
		sourceId: input.sourceId,
		sourceOpportunityId: input.sourceOpportunityId,
		canonicalUrl: canonical,
		applyUrl,
		title,
		descriptionRaw: input.description,
		descriptionText: description.text,
		organizationName,
		publishedAt: published.date,
		locationText,
		countries,
		eligibilityScope: input.eligibility.scope,
		eligibleCountries: input.eligibility.countries,
		eligibleRegions: input.eligibility.regions,
		eligibilityText: input.eligibility.text,
		remoteType: input.remoteType,
		skills: A.uniq([
			...extractSkills(title + LINE_BREAK + description.text, [
				...input.tags,
				...input.explicitSkills,
			]),
			...customSkills(input.explicitSkills),
		]),
		tags: A.uniq(presentOnly(A.map(input.tags, cleanInline))),
		category: deriveCategory(title, input.categoryHints),
		industry: null,
		seniority: resolveSeniority(title, input.seniorityLabels),
		compensation: input.compensation.compensation,
		applicationDeadline: deadline,
		status:
			deadline !== null && deadline.getTime() < now.getTime()
				? OPPORTUNITY_STATUS.EXPIRED
				: OPPORTUNITY_STATUS.ACTIVE,
		qualityStatus: assessQuality(qualityIssues),
		qualityIssues,
		sourceMetadata: input.sourceMetadata,
		job: jobBlockOf(input),
		project: projectBlockOf(input),
	};
};

export const buildDraft = (
	input: TDraftInput,
	now: Date,
): TOpportunityDraft | null => {
	const canonical = canonicalUrl(input.listingUrl);
	const title = cleanInline(input.title);
	return canonical === null ||
		title === null ||
		input.sourceOpportunityId.trim().length === 0
		? null
		: assemble(input, canonical, title, now);
};
