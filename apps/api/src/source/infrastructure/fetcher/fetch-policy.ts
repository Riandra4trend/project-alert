import { A, D } from "@mobily/ts-belt";
import { match, P } from "ts-pattern";

export type TFetchPolicy = {
	maxAttempts: number;
	backoffBaseMs: number;
	backoffFactor: number;
	backoffCapMs: number;
	retryAfterMaxMs: number;
	maxBytes: number;
	maxRedirects: number;
	robotsTtlSeconds: number;
};

export const FETCH_POLICY: TFetchPolicy = {
	maxAttempts: 3,
	backoffBaseMs: 500,
	backoffFactor: 2,
	backoffCapMs: 10_000,
	retryAfterMaxMs: 60_000,
	maxBytes: 5_242_880,
	maxRedirects: 5,
	robotsTtlSeconds: 86_400,
};

export const HTTP_HEADER = {
	USER_AGENT: "user-agent",
	RETRY_AFTER: "retry-after",
	LOCATION: "location",
	COOKIE: "cookie",
	HOST: "host",
	REFERER: "referer",
	ORIGIN: "origin",
	FORWARDED: "forwarded",
	X_FORWARDED_FOR: "x-forwarded-for",
	X_FORWARDED_HOST: "x-forwarded-host",
	X_REAL_IP: "x-real-ip",
} as const;

const FORBIDDEN_HEADERS: readonly string[] = [
	HTTP_HEADER.USER_AGENT,
	HTTP_HEADER.COOKIE,
	HTTP_HEADER.HOST,
	HTTP_HEADER.REFERER,
	HTTP_HEADER.ORIGIN,
	HTTP_HEADER.FORWARDED,
	HTTP_HEADER.X_FORWARDED_FOR,
	HTTP_HEADER.X_FORWARDED_HOST,
	HTTP_HEADER.X_REAL_IP,
];

const MS_PER_SECOND = 1_000;
const MS_PER_MINUTE = 60_000;
const SECONDS_PATTERN = /^\d+$/;

export const backoffDelayMs = (
	attempt: number,
	random: number,
	policy: TFetchPolicy,
): number =>
	Math.floor(
		random *
			Math.min(
				policy.backoffCapMs,
				policy.backoffBaseMs * policy.backoffFactor ** (attempt - 1),
			),
	);

export const retryAfterMs = (
	header: string | undefined,
	nowMs: number,
): number | null =>
	match(header?.trim())
		.with(P.nullish, (): null => null)
		.when(
			(value): boolean => SECONDS_PATTERN.test(value),
			(value): number => Number(value) * MS_PER_SECOND,
		)
		.otherwise((value): number | null => {
			const at = Date.parse(value);
			return Number.isNaN(at) ? null : Math.max(0, at - nowMs);
		});

export const requestHeaders = (
	adapterHeaders: Readonly<Record<string, string>> | undefined,
	userAgent: string,
): Record<string, string> => {
	const lowered = D.fromPairs(
		A.map(
			D.toPairs(adapterHeaders ?? {}),
			([name, value]): readonly [string, string] => [name.toLowerCase(), value],
		),
	);
	const allowed = D.filterWithKey(
		lowered,
		(name): boolean => !A.includes(FORBIDDEN_HEADERS, String(name)),
	);
	return { ...allowed, [HTTP_HEADER.USER_AGENT]: userAgent };
};

export const pacingIntervalMs = (
	rateLimitPerMinute: number,
	crawlDelaySeconds: number | null,
): number =>
	Math.max(
		Math.ceil(MS_PER_MINUTE / rateLimitPerMinute),
		(crawlDelaySeconds ?? 0) * MS_PER_SECOND,
	);

export const userAgentOf = (product: string, contactUrl: string): string =>
	`${product} (+${contactUrl})`;
