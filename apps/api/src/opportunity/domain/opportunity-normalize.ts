import { createHash } from "node:crypto";
import { A } from "@mobily/ts-belt";
import { match, P } from "ts-pattern";
import type {
	TJobDraft,
	TOpportunityDraft,
	TProjectDraft,
} from "#/opportunity/domain/opportunity-draft.ts";

const HASH_ALGORITHM = "sha256";
const HASH_ENCODING = "hex";
const UNICODE_FORM = "NFKD";
const COMBINING_MARKS = /\p{M}+/gu;
const NON_WORD = /[^\p{L}\p{N}]+/gu;
const SPACE = " ";
const KEY_SEPARATOR = "|";
const EMPTY = "";
const SINGLE_TOKEN = 1;

export const COMPANY_SUFFIXES: readonly string[] = [
	"inc",
	"incorporated",
	"ltd",
	"limited",
	"llc",
	"llp",
	"gmbh",
	"kg",
	"corp",
	"corporation",
	"co",
	"company",
	"plc",
	"sa",
	"sarl",
	"srl",
	"bv",
	"ag",
	"pty",
	"pte",
	"oy",
	"ab",
];

export type TDraftFingerprint = {
	titleNormalized: string;
	organizationNormalized: string | null;
	contentHash: string;
	dedupeKey: string;
};

const sha256 = (value: string): string =>
	createHash(HASH_ALGORITHM).update(value).digest(HASH_ENCODING);

export const textNormalize = (value: string): string =>
	value
		.normalize(UNICODE_FORM)
		.replace(COMBINING_MARKS, EMPTY)
		.toLowerCase()
		.replace(NON_WORD, SPACE)
		.trim();

const suffixesDrop = (tokens: readonly string[]): readonly string[] => {
	const last = A.last(tokens);
	const droppable =
		last !== undefined &&
		tokens.length > SINGLE_TOKEN &&
		A.includes(COMPANY_SUFFIXES, last);
	return droppable
		? suffixesDrop(A.take(tokens, tokens.length - SINGLE_TOKEN))
		: tokens;
};

export const organizationNormalize = (name: string | null): string | null => {
	const tokens = A.filter(
		textNormalize(name ?? EMPTY).split(SPACE),
		(token): boolean => token !== EMPTY,
	);
	return match(A.join(suffixesDrop(tokens), SPACE))
		.with(EMPTY, (): null => null)
		.otherwise((joined): string => joined);
};

const sorted = (values: readonly string[]): readonly string[] =>
	A.sort(values, (left, right): number => left.localeCompare(right));

const isoOf = (value: Date | null): string | null =>
	match(value)
		.with(P.nullish, (): null => null)
		.otherwise((date): string => date.toISOString());

const jobSignature = (job: TJobDraft | null): unknown =>
	match(job)
		.with(P.nullish, (): null => null)
		.otherwise((found): unknown => [
			found.employmentType,
			found.salaryAnnualMin,
			found.salaryAnnualMax,
			found.visaSponsorship,
			found.qualifications,
			found.workAuthorization,
		]);

const projectSignature = (project: TProjectDraft | null): unknown =>
	match(project)
		.with(P.nullish, (): null => null)
		.otherwise((found): unknown => [
			found.pricingModel,
			found.budgetMin,
			found.budgetMax,
			found.hourlyRateMin,
			found.hourlyRateMax,
			found.estimatedDuration,
			found.workload,
			found.deliverables,
			found.clientCountry,
			found.clientRating,
			found.clientVerified,
			isoOf(found.proposalDeadline),
			found.engagementType,
			found.bidCount,
		]);

export const contentHashOf = (draft: TOpportunityDraft): string =>
	sha256(
		JSON.stringify([
			draft.type,
			draft.title,
			draft.descriptionText,
			draft.organizationName,
			draft.canonicalUrl,
			draft.applyUrl,
			isoOf(draft.publishedAt),
			draft.locationText,
			sorted(draft.countries),
			draft.eligibilityScope,
			sorted(draft.eligibleCountries),
			sorted(draft.eligibleRegions),
			draft.eligibilityText,
			draft.remoteType,
			sorted(draft.skills),
			sorted(draft.tags),
			draft.category,
			draft.industry,
			draft.seniority,
			draft.compensation,
			isoOf(draft.applicationDeadline),
			draft.status,
			draft.qualityStatus,
			sorted(draft.qualityIssues),
			jobSignature(draft.job),
			projectSignature(draft.project),
		]),
	);

export const dedupeKeyOf = (
	type: TOpportunityDraft["type"],
	organizationNormalized: string | null,
	titleNormalized: string,
): string =>
	sha256(
		A.join(
			[type, organizationNormalized ?? EMPTY, titleNormalized],
			KEY_SEPARATOR,
		),
	);

export const fingerprintOf = (draft: TOpportunityDraft): TDraftFingerprint => {
	const titleNormalized = textNormalize(draft.title);
	const organizationNormalized = organizationNormalize(draft.organizationName);
	return {
		titleNormalized,
		organizationNormalized,
		contentHash: contentHashOf(draft),
		dedupeKey: dedupeKeyOf(draft.type, organizationNormalized, titleNormalized),
	};
};
