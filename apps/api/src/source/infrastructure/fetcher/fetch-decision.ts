import { SOURCE_MESSAGE } from "@app/messages";
import { A } from "@mobily/ts-belt";
import { RUN_ERROR_KIND } from "@app/schemas";
import { match, P } from "ts-pattern";
import { EFetch } from "#/source/domain/source-errors.ts";
import {
	backoffDelayMs,
	HTTP_HEADER,
	retryAfterMs,
	type TFetchPolicy,
} from "#/source/infrastructure/fetcher/fetch-policy.ts";
import {
	statusIsOk,
	type TExchangeResult,
} from "#/source/infrastructure/fetcher/http-exchange.ts";

export const DECISION = {
	DONE: "done",
	FAIL: "fail",
	RETRY: "retry",
} as const;

export type TAttemptDecision =
	| { readonly _tag: typeof DECISION.DONE; readonly result: TExchangeResult }
	| { readonly _tag: typeof DECISION.FAIL; readonly error: EFetch }
	| {
			readonly _tag: typeof DECISION.RETRY;
			readonly delayMs: number;
			readonly retryAfter: boolean;
	  };

export type TAttemptState = {
	attempt: number;
	retryAfterUsed: boolean;
	random: number;
	nowMs: number;
	policy: TFetchPolicy;
};

const STATUS_UNAUTHORIZED = 401;
const STATUS_FORBIDDEN = 403;
const STATUS_TOO_MANY = 429;
const STATUS_UNAVAILABLE = 503;
const STATUS_SERVER_MIN = 500;

const FORBIDDEN_STATUSES: readonly number[] = [
	STATUS_UNAUTHORIZED,
	STATUS_FORBIDDEN,
];
const RETRY_AFTER_STATUSES: readonly number[] = [
	STATUS_TOO_MANY,
	STATUS_UNAVAILABLE,
];
const RETRYABLE_KINDS: readonly EFetch["kind"][] = [
	RUN_ERROR_KIND.NETWORK,
	RUN_ERROR_KIND.TIMEOUT,
];

const fail = (
	result: TExchangeResult,
	kind: EFetch["kind"],
	message: string,
): TAttemptDecision => ({
	_tag: DECISION.FAIL,
	error: new EFetch({ kind, url: result.url, status: result.status, message }),
});

const backoffOr = (
	state: TAttemptState,
	failure: TAttemptDecision,
): TAttemptDecision =>
	state.attempt < state.policy.maxAttempts
		? {
				_tag: DECISION.RETRY,
				delayMs: backoffDelayMs(state.attempt, state.random, state.policy),
				retryAfter: false,
			}
		: failure;

export const decideFailure = (
	error: EFetch,
	state: TAttemptState,
): TAttemptDecision =>
	A.includes(RETRYABLE_KINDS, error.kind)
		? backoffOr(state, { _tag: DECISION.FAIL, error })
		: { _tag: DECISION.FAIL, error };

const decideRetryAfter = (
	result: TExchangeResult,
	delayMs: number | null,
	state: TAttemptState,
): TAttemptDecision =>
	match({ delayMs, used: state.retryAfterUsed })
		.with(
			{ delayMs: P.number, used: false },
			(found): boolean => found.delayMs <= state.policy.retryAfterMaxMs,
			(found): TAttemptDecision => ({
				_tag: DECISION.RETRY,
				delayMs: found.delayMs,
				retryAfter: true,
			}),
		)
		.with(
			{ delayMs: P.nullish },
			(): boolean => result.status === STATUS_UNAVAILABLE,
			(): TAttemptDecision =>
				backoffOr(
					state,
					fail(result, RUN_ERROR_KIND.HTTP, SOURCE_MESSAGE.FETCH_SERVER_ERROR),
				),
		)
		.otherwise(
			(): TAttemptDecision =>
				fail(result, RUN_ERROR_KIND.BLOCKED, SOURCE_MESSAGE.FETCH_RATE_LIMITED),
		);

export const decideResponse = (
	result: TExchangeResult,
	state: TAttemptState,
): TAttemptDecision =>
	match(result.status)
		.when(statusIsOk, (): TAttemptDecision => ({ _tag: DECISION.DONE, result }))
		.when(
			(status): boolean => A.includes(FORBIDDEN_STATUSES, status),
			(): TAttemptDecision =>
				fail(result, RUN_ERROR_KIND.BLOCKED, SOURCE_MESSAGE.FETCH_FORBIDDEN),
		)
		.when(
			(status): boolean => A.includes(RETRY_AFTER_STATUSES, status),
			(): TAttemptDecision =>
				decideRetryAfter(
					result,
					retryAfterMs(result.headers[HTTP_HEADER.RETRY_AFTER], state.nowMs),
					state,
				),
		)
		.when(
			(status): boolean => status >= STATUS_SERVER_MIN,
			(): TAttemptDecision =>
				backoffOr(
					state,
					fail(result, RUN_ERROR_KIND.HTTP, SOURCE_MESSAGE.FETCH_SERVER_ERROR),
				),
		)
		.otherwise(
			(): TAttemptDecision =>
				fail(result, RUN_ERROR_KIND.HTTP, SOURCE_MESSAGE.FETCH_HTTP_ERROR),
		);
