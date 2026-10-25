import { RUN_ERROR_KIND } from "@app/schemas";
import { describe, expect, it } from "vitest";
import { EFetch } from "#/source/domain/source-errors.ts";
import {
	DECISION,
	decideFailure,
	decideResponse,
	type TAttemptState,
} from "#/source/infrastructure/fetcher/fetch-decision.ts";
import {
	backoffDelayMs,
	FETCH_POLICY,
	HTTP_HEADER,
	retryAfterMs,
} from "#/source/infrastructure/fetcher/fetch-policy.ts";
import type { TExchangeResult } from "#/source/infrastructure/fetcher/http-exchange.ts";

const state = (overrides: Partial<TAttemptState> = {}): TAttemptState => ({
	attempt: 1,
	retryAfterUsed: false,
	random: 1,
	nowMs: 0,
	policy: FETCH_POLICY,
	...overrides,
});

const NO_HEADERS: Readonly<Record<string, string>> = {};

const result = (status: number, retryAfter?: string): TExchangeResult => ({
	status,
	url: "https://jobs.example.com/x",
	headers:
		retryAfter === undefined
			? NO_HEADERS
			: { [HTTP_HEADER.RETRY_AFTER]: retryAfter },
	body: "",
});

describe("decideResponse", () => {
	it("waits once for a short Retry-After on 429 and 503", () => {
		expect(decideResponse(result(429, "5"), state())).toEqual({
			_tag: DECISION.RETRY,
			delayMs: 5_000,
			retryAfter: true,
		});
		expect(decideResponse(result(503, "60"), state())._tag).toBe(
			DECISION.RETRY,
		);
	});

	it("blocks when Retry-After is too long or already used", () => {
		const long = decideResponse(result(429, "120"), state());
		const again = decideResponse(
			result(503, "1"),
			state({ retryAfterUsed: true }),
		);

		expect(long._tag === DECISION.FAIL && long.error.kind).toBe(
			RUN_ERROR_KIND.BLOCKED,
		);
		expect(again._tag === DECISION.FAIL && again.error.kind).toBe(
			RUN_ERROR_KIND.BLOCKED,
		);
	});

	it("blocks a 429 without Retry-After", () => {
		const decision = decideResponse(result(429), state());
		expect(decision._tag === DECISION.FAIL && decision.error.kind).toBe(
			RUN_ERROR_KIND.BLOCKED,
		);
	});

	it("does not retry a network failure after the last attempt", () => {
		const error = new EFetch({
			kind: RUN_ERROR_KIND.NETWORK,
			url: "https://jobs.example.com/x",
			status: null,
			message: "down",
		});
		expect(decideFailure(error, state({ attempt: 2 }))._tag).toBe(
			DECISION.RETRY,
		);
		expect(decideFailure(error, state({ attempt: 3 }))._tag).toBe(
			DECISION.FAIL,
		);
	});
});

describe("fetch policy", () => {
	it("uses capped exponential backoff with full jitter", () => {
		expect(backoffDelayMs(1, 1, FETCH_POLICY)).toBe(500);
		expect(backoffDelayMs(3, 1, FETCH_POLICY)).toBe(2_000);
		expect(backoffDelayMs(10, 1, FETCH_POLICY)).toBe(10_000);
		expect(backoffDelayMs(3, 0, FETCH_POLICY)).toBe(0);
	});

	it("parses Retry-After seconds and dates", () => {
		expect(retryAfterMs("7", 0)).toBe(7_000);
		expect(retryAfterMs("Thu, 01 Jan 1970 00:00:30 GMT", 0)).toBe(30_000);
		expect(retryAfterMs(undefined, 0)).toBeNull();
		expect(retryAfterMs("soon", 0)).toBeNull();
	});
});
