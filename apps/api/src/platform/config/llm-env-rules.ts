import { z } from "zod";
import { blankAsUndefined } from "#/platform/config/env-parsers.ts";

export const LLM_ENV_DEFAULT = {
	DAILY_REQUEST_LIMIT: 500,
	TIMEOUT_MS: 20_000,
	TIMEOUT_MAX_MS: 120_000,
} as const;

export const llmEnvShape = {
	LLM_API_URL: z.preprocess(blankAsUndefined, z.url().optional()),
	LLM_API_KEY: z.preprocess(blankAsUndefined, z.string().min(1).optional()),
	LLM_MODEL: z.preprocess(blankAsUndefined, z.string().min(1).optional()),
	LLM_DAILY_REQUEST_LIMIT: z.preprocess(
		blankAsUndefined,
		z.coerce
			.number()
			.int()
			.min(0)
			.default(LLM_ENV_DEFAULT.DAILY_REQUEST_LIMIT),
	),
	LLM_TIMEOUT_MS: z.preprocess(
		blankAsUndefined,
		z.coerce
			.number()
			.int()
			.positive()
			.max(LLM_ENV_DEFAULT.TIMEOUT_MAX_MS)
			.default(LLM_ENV_DEFAULT.TIMEOUT_MS),
	),
};

const llmEnvSchema = z.object(llmEnvShape);

export type TLlmEnv = z.infer<typeof llmEnvSchema>;
