import { SOURCE_MESSAGE } from "@app/messages";
import {
	RUN_ERROR_KIND,
	RUN_STATUS,
	type TRunErrorKind,
	type TRunStatus,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { Effect } from "effect";
import { match } from "ts-pattern";
import type {
	TAdapterContext,
	TAdapterOutput,
	TSourceAdapter,
} from "#/source/domain/source-adapter.ts";
import {
	type EAdapterParse,
	type EFetch,
	SOURCE_ERROR_TAG,
} from "#/source/domain/source-errors.ts";
import { SCHEDULE_RULE } from "#/source/domain/source-schedule.ts";

export const ATTEMPT = {
	COLLECTED: "collected",
	FAILED: "failed",
} as const;

export type TRunFailure = {
	readonly _tag: typeof ATTEMPT.FAILED;
	readonly status: TRunStatus;
	readonly errorKind: TRunErrorKind;
	readonly message: string;
};

export type TAttemptOutcome =
	| { readonly _tag: typeof ATTEMPT.COLLECTED; readonly output: TAdapterOutput }
	| TRunFailure;

const BLOCKING_KINDS: readonly TRunErrorKind[] = [
	RUN_ERROR_KIND.BLOCKED,
	RUN_ERROR_KIND.ROBOTS,
];

const failure = (errorKind: TRunErrorKind, message: string): TRunFailure => ({
	_tag: ATTEMPT.FAILED,
	status: A.includes(BLOCKING_KINDS, errorKind)
		? RUN_STATUS.BLOCKED
		: RUN_STATUS.FAILED,
	errorKind,
	message,
});

const failureOf = (error: EFetch | EAdapterParse): TRunFailure =>
	match(error)
		.with(
			{ _tag: SOURCE_ERROR_TAG.FETCH },
			(found): TRunFailure =>
				failure(found.kind, `${found.message} ${found.url}`),
		)
		.with(
			{ _tag: SOURCE_ERROR_TAG.ADAPTER_PARSE },
			(found): TRunFailure =>
				failure(RUN_ERROR_KIND.PARSE, `${found.message} ${found.url}`),
		)
		.exhaustive();

export const collectAttempt = (
	adapter: TSourceAdapter,
	context: TAdapterContext,
): Effect.Effect<TAttemptOutcome> =>
	Effect.suspend(() => adapter.collect(context)).pipe(
		Effect.map(
			(output): TAttemptOutcome => ({ _tag: ATTEMPT.COLLECTED, output }),
		),
		Effect.timeoutOrElse({
			duration: SCHEDULE_RULE.COLLECT_BUDGET_MS,
			orElse: (): Effect.Effect<TAttemptOutcome> =>
				Effect.succeed(
					failure(RUN_ERROR_KIND.TIMEOUT, SOURCE_MESSAGE.RUN_BUDGET_EXCEEDED),
				),
		}),
		Effect.catch(
			(error): Effect.Effect<TAttemptOutcome> =>
				Effect.succeed(failureOf(error)),
		),
		Effect.catchDefect(
			(): Effect.Effect<TAttemptOutcome> =>
				Effect.succeed(
					failure(RUN_ERROR_KIND.INTERNAL, SOURCE_MESSAGE.RUN_INTERNAL),
				),
		),
	);
