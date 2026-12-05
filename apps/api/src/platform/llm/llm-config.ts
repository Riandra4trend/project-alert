import { match, P } from "ts-pattern";
import type { TLlmEnv } from "#/platform/config/llm-env-rules.ts";

export type TLlmConfig = {
	url: string;
	apiKey: string;
	model: string;
	dailyLimit: number;
	timeoutMs: number;
};

export const llmConfigOf = (env: TLlmEnv): TLlmConfig | null =>
	match({ url: env.LLM_API_URL, apiKey: env.LLM_API_KEY, model: env.LLM_MODEL })
		.with(
			{ url: P.string, apiKey: P.string, model: P.string },
			(found): TLlmConfig => ({
				url: found.url,
				apiKey: found.apiKey,
				model: found.model,
				dailyLimit: env.LLM_DAILY_REQUEST_LIMIT,
				timeoutMs: env.LLM_TIMEOUT_MS,
			}),
		)
		.otherwise((): null => null);
