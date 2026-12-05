import { z } from "zod";
import type { TLlmConfig } from "#/platform/llm/llm-config.ts";
import type { TLlmRequest } from "#/platform/llm/llm-service.ts";
import type { TLlmHttpRequest } from "#/platform/llm/llm-transport.ts";

const CHAT_COMPLETIONS = {
	PATH: "/chat/completions",
	ROLE_SYSTEM: "system",
	ROLE_USER: "user",
	RESPONSE_FORMAT: "json_object",
	HEADER_AUTHORIZATION: "authorization",
	HEADER_CONTENT_TYPE: "content-type",
	BEARER_PREFIX: "Bearer ",
	CONTENT_TYPE_JSON: "application/json",
	TEMPERATURE: 0,
} as const;

const TRAILING_SLASHES = /\/+$/;
const CODE_FENCE = /^\s*```[a-z]*\s*|\s*```\s*$/g;
const EMPTY = "";

const completionSchema = z.object({
	choices: z
		.array(z.object({ message: z.object({ content: z.string().min(1) }) }))
		.min(1),
});

export const chatRequestOf = <TValue>(
	config: TLlmConfig,
	request: TLlmRequest<TValue>,
	signal: AbortSignal,
): TLlmHttpRequest => ({
	url: `${config.url.replace(TRAILING_SLASHES, EMPTY)}${CHAT_COMPLETIONS.PATH}`,
	headers: {
		[CHAT_COMPLETIONS.HEADER_AUTHORIZATION]: `${CHAT_COMPLETIONS.BEARER_PREFIX}${config.apiKey}`,
		[CHAT_COMPLETIONS.HEADER_CONTENT_TYPE]: CHAT_COMPLETIONS.CONTENT_TYPE_JSON,
	},
	body: JSON.stringify({
		model: config.model,
		messages: [
			{ role: CHAT_COMPLETIONS.ROLE_SYSTEM, content: request.system },
			{ role: CHAT_COMPLETIONS.ROLE_USER, content: request.user },
		],
		max_tokens: request.maxTokens,
		temperature: CHAT_COMPLETIONS.TEMPERATURE,
		response_format: { type: CHAT_COMPLETIONS.RESPONSE_FORMAT },
	}),
	signal,
});

export const completionContentOf = (envelope: unknown): string | null => {
	const parsed = completionSchema.safeParse(envelope);
	return parsed.success
		? (parsed.data.choices[0]?.message.content.replace(CODE_FENCE, EMPTY) ??
				null)
		: null;
};
