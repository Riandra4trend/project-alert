import { A } from "@mobily/ts-belt";
import { match, P } from "ts-pattern";

export const TIMEZONE_FALLBACK = "UTC";
export const SERVER_DEFAULT_TIMEZONE = "UTC";

const TIMEZONE_KEY = "timeZone";

export type TTimezoneSource = {
	supportedValuesOf?: (key: typeof TIMEZONE_KEY) => string[];
};

export const timezoneOr = (zone: string | null | undefined): string =>
	match(zone?.trim())
		.with(P.union(P.nullish, ""), (): string => TIMEZONE_FALLBACK)
		.otherwise((value): string => value);

export const browserTimezone = (): string =>
	timezoneOr(new Intl.DateTimeFormat().resolvedOptions().timeZone);

export const initialTimezone = (stored: string, browser: string): string =>
	match(stored.trim())
		.with(P.union("", SERVER_DEFAULT_TIMEZONE), (): string => browser)
		.otherwise((value): string => value);

export const supportedTimezones = (
	source: TTimezoneSource,
): readonly string[] => source.supportedValuesOf?.(TIMEZONE_KEY) ?? [];

export const timezoneOptions = (
	current: string,
	supported: readonly string[],
): readonly string[] =>
	A.includes(supported, current) ? supported : A.prepend(supported, current);
