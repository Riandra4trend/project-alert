import { presentOnly } from "#/source/domain/normalization/present.ts";
import { A, D } from "@mobily/ts-belt";
import {
	COUNTRY_ALIASES,
	COUNTRY_NAME,
	ELIGIBILITY_SCOPE,
	isCountryCode,
	REGION,
	REGION_ALIASES,
	type TCountryCode,
	type TEligibilityScope,
	type TRegion,
} from "@app/schemas";
import { match } from "ts-pattern";
import {
	phraseEntries,
	phraseMatcher,
	type TPhraseEntry,
} from "#/source/domain/normalization/phrase-match.ts";

export type TPlaces = {
	countries: readonly TCountryCode[];
	regions: readonly TRegion[];
	worldwide: boolean;
	exclusive: boolean;
};

export type TEligibilityParse = {
	scope: TEligibilityScope;
	countries: readonly string[];
	regions: readonly string[];
	text: string | null;
};

const STATE_CODE_COLLISIONS: readonly string[] = [
	"AR",
	"CA",
	"CO",
	"DE",
	"ID",
	"IL",
	"IN",
	"MT",
];
const ISO_TOKEN = /(?<![A-Za-z])[A-Z]{2}(?![A-Za-z])/g;
const FLAG = /([\u{1F1E6}-\u{1F1FF}])([\u{1F1E6}-\u{1F1FF}])/gu;
const FLAG_BASE = 0x1f1e6;
const LETTER_A = 65;
const EXCLUSIVE = /\bonly\b/i;
const BLANK = " ";
const EMPTY = "";

type TPlaceKey = TCountryCode | TRegion;

const countryPhrases = A.flat(
	A.map(D.keys(COUNTRY_NAME), (code): readonly TPhraseEntry<TPlaceKey>[] =>
		phraseEntries<TPlaceKey>(code, [
			COUNTRY_NAME[code],
			...(COUNTRY_ALIASES[code] ?? []),
		]),
	),
);

const regionPhrases = A.flat(
	A.map(D.keys(REGION_ALIASES), (region): readonly TPhraseEntry<TPlaceKey>[] =>
		phraseEntries<TPlaceKey>(region, REGION_ALIASES[region]),
	),
);

const findPlaces = phraseMatcher<TPlaceKey>([
	...countryPhrases,
	...regionPhrases,
]);

const flagCountries = (text: string): readonly TCountryCode[] =>
	presentOnly(
		A.map(Array.from(text.matchAll(FLAG)), (hit): TCountryCode | null => {
			const code = String.fromCharCode(
				(hit[1]?.codePointAt(0) ?? 0) - FLAG_BASE + LETTER_A,
				(hit[2]?.codePointAt(0) ?? 0) - FLAG_BASE + LETTER_A,
			);
			return isCountryCode(code) ? code : null;
		}),
	);

const isoCountries = (text: string): readonly TCountryCode[] =>
	presentOnly(
		A.map(
			Array.from(text.replace(FLAG, BLANK).matchAll(ISO_TOKEN)),
			(hit): TCountryCode | null =>
				isCountryCode(hit[0]) && !A.includes(STATE_CODE_COLLISIONS, hit[0])
					? hit[0]
					: null,
		),
	);

const isCountry = (key: TPlaceKey): key is TCountryCode => isCountryCode(key);
const isRegion = (key: TPlaceKey): key is TRegion => !isCountryCode(key);

export const parsePlaces = (text: string): TPlaces => {
	const keys = findPlaces(text.replace(FLAG, BLANK));
	const regions = A.filter(keys, isRegion);
	return {
		countries: A.uniq([
			...flagCountries(text),
			...A.filter(keys, isCountry),
			...isoCountries(text),
		]),
		regions: A.reject(
			regions,
			(region): boolean => region === REGION.WORLDWIDE,
		),
		worldwide: A.includes(regions, REGION.WORLDWIDE),
		exclusive: EXCLUSIVE.test(text),
	};
};

export const eligibilityOf = (
	places: TPlaces,
	text: string | null,
): TEligibilityParse => {
	const restricted =
		A.isNotEmpty(places.countries) || A.isNotEmpty(places.regions);
	const scope = match({ restricted, worldwide: places.worldwide })
		.with(
			{ worldwide: true, restricted: true },
			(): TEligibilityScope =>
				places.exclusive
					? ELIGIBILITY_SCOPE.RESTRICTED
					: ELIGIBILITY_SCOPE.WORLDWIDE,
		)
		.with(
			{ worldwide: true },
			(): TEligibilityScope => ELIGIBILITY_SCOPE.WORLDWIDE,
		)
		.with(
			{ restricted: true },
			(): TEligibilityScope => ELIGIBILITY_SCOPE.RESTRICTED,
		)
		.otherwise((): TEligibilityScope => ELIGIBILITY_SCOPE.UNKNOWN);
	const keep = scope === ELIGIBILITY_SCOPE.RESTRICTED;
	return {
		scope,
		countries: keep ? places.countries : [],
		regions: keep ? places.regions : [],
		text,
	};
};

export const parseEligibility = (text: string | null): TEligibilityParse => {
	const trimmed = text?.trim() ?? EMPTY;
	return eligibilityOf(
		parsePlaces(trimmed),
		trimmed.length === 0 ? null : trimmed,
	);
};
