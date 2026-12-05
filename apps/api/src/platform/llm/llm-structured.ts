import { Effect, Schema } from "effect";
import type { TLlmBudget } from "#/platform/llm/llm-budget.ts";
import {
	chatRequestOf,
	completionContentOf,
} from "#/platform/llm/llm-completion.ts";
import type { TLlmConfig } from "#/platform/llm/llm-config.ts";
import type { TLlmRequest, TLlmService } from "#/platform/llm/llm-service.ts";
import type { TLlmTransport } from "#/platform/llm/llm-transport.ts";

export const LLM_FALLBACK = {
	OVER_BUDGET: "over_budget",
	BUDGET_UNAVAILABLE: "budget_unavailable",
	TIMEOUT: "timeout",
	TRANSPORT: "transport",
	HTTP_STATUS: "http_status",
	INVALID_JSON: "invalid_json",
	SCHEMA_MISMATCH: "schema_mismatch",
} as const;

export type TLlmFallback = (typeof LLM_FALLBACK)[keyof typeof LLM_FALLBACK];

const LLM_ERROR_TAG = {
	FALLBACK: "ELlmFallback",
} as const;

const LLM_LOG = {
	FALLBACK: "llm.fallback",
} as const;

const HTTP_OK_MIN = 200;
const HTTP_OK_MAX = 299;

class ELlmFallback extends Schema.TaggedError<ELlmFallback>()(
	LLM_ERROR_TAG.FALLBACK,
	{
		reason: Schema.String,
	},
) {}

export type TLlmDeps = {
	config: TLlmConfig | null;
	transport: TLlmTransport;
	budget: TLlmBudget;
	now: () => Date;
};

const fallback = (reason: TLlmFallback): ELlmFallback =>
	new ELlmFallback({ reason });

const jsonParse = (
	text: string,
	reason: TLlmFallback,
): Effect.Effect<unknown, ELlmFallback> =>
	Effect.try({
		try: (): unknown => JSON.parse(text),
		catch: (): ELlmFallback => fallback(reason),
	});

const attempt = <TValue>(
	deps: TLlmDeps,
	config: TLlmConfig,
	request: TLlmRequest<TValue>,
): Effect.Effect<TValue, ELlmFallback> =>
	Effect.gen(function* () {
		const allowed = yield* Effect.tryPromise({
			try: (): Promise<boolean> => deps.budget.take(deps.now()),
			catch: (): ELlmFallback => fallback(LLM_FALLBACK.BUDGET_UNAVAILABLE),
		});
		if (!allowed) {
			return yield* fallback(LLM_FALLBACK.OVER_BUDGET);
		}

		const response = yield* Effect.tryPromise({
			try: (signal) => deps.transport(chatRequestOf(config, request, signal)),
			catch: (): ELlmFallback => fallback(LLM_FALLBACK.TRANSPORT),
		}).pipe(
			Effect.timeoutOrElse({
				duration: config.timeoutMs,
				orElse: () => Effect.fail(fallback(LLM_FALLBACK.TIMEOUT)),
			}),
		);
		if (response.status < HTTP_OK_MIN || response.status > HTTP_OK_MAX) {
			return yield* fallback(LLM_FALLBACK.HTTP_STATUS);
		}

		const envelope = yield* jsonParse(response.body, LLM_FALLBACK.INVALID_JSON);
		const content = completionContentOf(envelope);
		if (content === null) {
			return yield* fallback(LLM_FALLBACK.INVALID_JSON);
		}

		const answer = yield* jsonParse(content, LLM_FALLBACK.INVALID_JSON);
		const validated = request.schema.safeParse(answer);
		if (!validated.success) {
			return yield* fallback(LLM_FALLBACK.SCHEMA_MISMATCH);
		}
		return validated.data;
	});

export const llmServiceCreate = (deps: TLlmDeps): TLlmService => ({
	enabled: deps.config !== null,
	structured: <TValue>(
		request: TLlmRequest<TValue>,
	): Effect.Effect<TValue | null> =>
		deps.config === null
			? Effect.succeed(null)
			: attempt(deps, deps.config, request).pipe(
					Effect.catch(
						(error): Effect.Effect<null> =>
							Effect.logWarning(
								LLM_LOG.FALLBACK,
								request.purpose,
								error.reason,
							).pipe(Effect.as(null)),
					),
				),
});
