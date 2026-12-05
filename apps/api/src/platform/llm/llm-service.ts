import { Context, Effect, Layer } from "effect";
import type { z } from "zod";
import { CacheService } from "#/platform/cache/redis.ts";
import { env } from "#/platform/config/env.ts";
import { llmBudgetCreate } from "#/platform/llm/llm-budget.ts";
import { llmConfigOf } from "#/platform/llm/llm-config.ts";
import { llmServiceCreate } from "#/platform/llm/llm-structured.ts";
import { llmTransportFetch } from "#/platform/llm/llm-transport.ts";
import { SERVICE_TAG } from "#/platform/service-tags.ts";
import type { TServiceId } from "#/shared/service-id.ts";

export const LLM_PURPOSE = {
	INTERPRET: "interpret",
	CLASSIFY: "classify",
} as const;

export type TLlmPurpose = (typeof LLM_PURPOSE)[keyof typeof LLM_PURPOSE];

export type TLlmRequest<TValue> = {
	purpose: TLlmPurpose;
	system: string;
	user: string;
	schema: z.ZodType<TValue>;
	maxTokens: number;
};

export type TLlmService = {
	enabled: boolean;
	structured: <TValue>(
		request: TLlmRequest<TValue>,
	) => Effect.Effect<TValue | null>;
};

export type TLlmServiceId = TServiceId<typeof SERVICE_TAG.LLM>;

export const LlmService = Context.Service<TLlmServiceId, TLlmService>(
	SERVICE_TAG.LLM,
);

export const llmServiceLayer = Layer.effect(
	LlmService,
	Effect.gen(function* () {
		const { client } = yield* CacheService;
		const config = llmConfigOf(env);

		return LlmService.of(
			llmServiceCreate({
				config,
				transport: llmTransportFetch,
				budget: llmBudgetCreate(client, config?.dailyLimit ?? 0),
				now: (): Date => new Date(),
			}),
		);
	}),
);
