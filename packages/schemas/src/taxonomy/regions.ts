import { z } from "zod";
import type { TCountryCode } from "./countries.ts";

export const REGION = {
	WORLDWIDE: "worldwide",
	EUROPE: "europe",
	EUROPEAN_UNION: "eu",
	NORTH_AMERICA: "north_america",
	LATIN_AMERICA: "latin_america",
	AMERICAS: "americas",
	ASIA_PACIFIC: "apac",
	ASIA: "asia",
	OCEANIA: "oceania",
	EMEA: "emea",
	MIDDLE_EAST: "middle_east",
	AFRICA: "africa",
} as const;

export type TRegion = (typeof REGION)[keyof typeof REGION];

export const regionSchema = z.enum(REGION);

const EUROPEAN_UNION: readonly TCountryCode[] = [
	"AT",
	"BE",
	"BG",
	"HR",
	"CY",
	"CZ",
	"DK",
	"EE",
	"FI",
	"FR",
	"DE",
	"GR",
	"HU",
	"IE",
	"IT",
	"LV",
	"LT",
	"LU",
	"MT",
	"NL",
	"PL",
	"PT",
	"RO",
	"SK",
	"SI",
	"ES",
	"SE",
];

const EUROPE: readonly TCountryCode[] = [
	...EUROPEAN_UNION,
	"GB",
	"CH",
	"NO",
	"IS",
	"RS",
	"UA",
];

const NORTH_AMERICA: readonly TCountryCode[] = ["US", "CA", "MX"];

const LATIN_AMERICA: readonly TCountryCode[] = [
	"MX",
	"BR",
	"AR",
	"CO",
	"CL",
	"PE",
	"UY",
	"CR",
];

const ASIA: readonly TCountryCode[] = [
	"IN",
	"PK",
	"BD",
	"LK",
	"JP",
	"KR",
	"CN",
	"HK",
	"TW",
	"PH",
	"ID",
	"MY",
	"TH",
	"VN",
	"SG",
];

const OCEANIA: readonly TCountryCode[] = ["AU", "NZ"];

const MIDDLE_EAST: readonly TCountryCode[] = ["AE", "SA", "IL", "TR", "EG"];

const AFRICA: readonly TCountryCode[] = ["ZA", "NG", "KE", "EG"];

export const REGION_COUNTRIES: Readonly<
	Record<TRegion, readonly TCountryCode[]>
> = {
	[REGION.WORLDWIDE]: [],
	[REGION.EUROPE]: EUROPE,
	[REGION.EUROPEAN_UNION]: EUROPEAN_UNION,
	[REGION.NORTH_AMERICA]: NORTH_AMERICA,
	[REGION.LATIN_AMERICA]: LATIN_AMERICA,
	[REGION.AMERICAS]: [...NORTH_AMERICA, ...LATIN_AMERICA],
	[REGION.ASIA_PACIFIC]: [...ASIA, ...OCEANIA],
	[REGION.ASIA]: ASIA,
	[REGION.OCEANIA]: OCEANIA,
	[REGION.EMEA]: [...EUROPE, ...MIDDLE_EAST, ...AFRICA],
	[REGION.MIDDLE_EAST]: MIDDLE_EAST,
	[REGION.AFRICA]: AFRICA,
};

export const REGION_ALIASES: Readonly<Record<TRegion, readonly string[]>> = {
	[REGION.WORLDWIDE]: ["worldwide", "anywhere", "global", "work from anywhere"],
	[REGION.EUROPE]: ["europe", "european"],
	[REGION.EUROPEAN_UNION]: ["eu", "european union"],
	[REGION.NORTH_AMERICA]: ["north america"],
	[REGION.LATIN_AMERICA]: ["latam", "latin america", "south america"],
	[REGION.AMERICAS]: ["americas", "the americas"],
	[REGION.ASIA_PACIFIC]: ["apac", "asia pacific", "asia-pacific"],
	[REGION.ASIA]: ["asia"],
	[REGION.OCEANIA]: ["oceania"],
	[REGION.EMEA]: ["emea"],
	[REGION.MIDDLE_EAST]: ["middle east", "mena"],
	[REGION.AFRICA]: ["africa"],
};
