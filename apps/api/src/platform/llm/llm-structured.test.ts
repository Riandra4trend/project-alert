import { Effect } from "effect";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { llmBudgetCreate, llmBudgetKey } from "#/platform/llm/llm-budget.ts";
import type { TLlmConfig } from "#/platform/llm/llm-config.ts";
import {
	LLM_PURPOSE,
	type TLlmRequest,
	type TLlmService,
} from "#/platform/llm/llm-service.ts";
import { llmServiceCreate } from "#/platform/llm/llm-structured.ts";
import type {
	TLlmHttpRequest,
	TLlmHttpResponse,
	TLlmTransport,
} from "#/platform/llm/llm-transport.ts";

const NOW = new Date("2026-11-01T10:00:00.000Z");
const HTTP_OK = 200;
const HTTP_UNAVAILABLE = 503;

const CONFIG: TLlmConfig = {
	url: "http://model.test/v1/",
	apiKey: "key",
	model: "model",
	dailyLimit: 2,
	timeoutMs: 20,
};

const answerSchema = z.object({ playbook: z.string(), score: z.number() });

type TAnswer = z.infer<typeof answerSchema>;

const REQUEST: TLlmRequest<TAnswer> = {
	purpose: LLM_PURPOSE.INTERPRET,
	system: "system prompt",
	user: "user prompt",
	schema: answerSchema,
	maxTokens: 300,
};

const completionBody = (content: string): string =>
	JSON.stringify({ choices: [{ message: { content } }] });

type TFakeTransport = {
	transport: TLlmTransport;
	requests: TLlmHttpRequest[];
};

const fakeTransport = (response: TLlmHttpResponse): TFakeTransport => {
	const requests: TLlmHttpRequest[] = [];
	return {
		requests,
		transport: async (request): Promise<TLlmHttpResponse> => {
			requests.push(request);
			return response;
		},
	};
};

const hangingTransport: TLlmTransport = (request) => {
	const { promise, reject } = Promise.withResolvers<TLlmHttpResponse>();
	request.signal.addEventListener("abort", (): void => reject(new Error()));
	return promise;
};

type TCounterClient = {
	incr: (key: string) => Promise<number>;
	expire: (key: string, seconds: number) => Promise<number>;
	counts: Map<string, number>;
};

const counterClient = (): TCounterClient => {
	const counts = new Map<string, number>();
	return {
		counts,
		incr: async (key: string): Promise<number> => {
			const next = (counts.get(key) ?? 0) + 1;
			counts.set(key, next);
			return next;
		},
		expire: async (): Promise<number> => 1,
	};
};

const serviceOf = (
	transport: TLlmTransport,
	config: TLlmConfig | null = CONFIG,
): TLlmService =>
	llmServiceCreate({
		config,
		transport,
		budget: llmBudgetCreate(counterClient(), CONFIG.dailyLimit),
		now: (): Date => NOW,
	});

const run = (
	service: TLlmService,
): Promise<TAnswer | null> => Effect.runPromise(service.structured(REQUEST));

describe("language model structured answers", () => {
	it("returns null without calling out when it is not configured", async (): Promise<void> => {
		const fake = fakeTransport({ status: HTTP_OK, body: "" });
		const service = serviceOf(fake.transport, null);

		expect(service.enabled).toBe(false);
		expect(await run(service)).toBeNull();
		expect(fake.requests).toHaveLength(0);
	});

	it("returns the validated answer and sends a chat completions request", async (): Promise<void> => {
		const fake = fakeTransport({
			status: HTTP_OK,
			body: completionBody('```json\n{"playbook":"job","score":3}\n```'),
		});
		const service = serviceOf(fake.transport);

		expect(service.enabled).toBe(true);
		expect(await run(service)).toEqual({ playbook: "job", score: 3 });
		expect(fake.requests[0]?.url).toBe("http://model.test/v1/chat/completions");
		expect(JSON.parse(fake.requests[0]?.body ?? "")).toMatchObject({
			model: CONFIG.model,
			max_tokens: REQUEST.maxTokens,
		});
	});

	it("returns null when the answer is not JSON", async (): Promise<void> => {
		const fake = fakeTransport({
			status: HTTP_OK,
			body: completionBody("not json"),
		});

		expect(await run(serviceOf(fake.transport))).toBeNull();
	});

	it("returns null when the envelope is not JSON", async (): Promise<void> => {
		const fake = fakeTransport({ status: HTTP_OK, body: "<html>" });

		expect(await run(serviceOf(fake.transport))).toBeNull();
	});

	it("returns null when the answer does not match the schema", async (): Promise<void> => {
		const fake = fakeTransport({
			status: HTTP_OK,
			body: completionBody('{"playbook":"job"}'),
		});

		expect(await run(serviceOf(fake.transport))).toBeNull();
	});

	it("returns null on an error status", async (): Promise<void> => {
		const fake = fakeTransport({ status: HTTP_UNAVAILABLE, body: "" });

		expect(await run(serviceOf(fake.transport))).toBeNull();
	});

	it("returns null once the daily budget is spent", async (): Promise<void> => {
		const fake = fakeTransport({
			status: HTTP_OK,
			body: completionBody('{"playbook":"job","score":1}'),
		});
		const service = serviceOf(fake.transport);

		expect(await run(service)).not.toBeNull();
		expect(await run(service)).not.toBeNull();
		expect(await run(service)).toBeNull();
		expect(fake.requests).toHaveLength(CONFIG.dailyLimit);
	});

	it("returns null when the budget store is unavailable", async (): Promise<void> => {
		const fake = fakeTransport({ status: HTTP_OK, body: "" });
		const service = llmServiceCreate({
			config: CONFIG,
			transport: fake.transport,
			budget: { take: (): Promise<boolean> => Promise.reject(new Error()) },
			now: (): Date => NOW,
		});

		expect(await run(service)).toBeNull();
		expect(fake.requests).toHaveLength(0);
	});

	it("returns null and aborts the request when it times out", async (): Promise<void> => {
		expect(await run(serviceOf(hangingTransport))).toBeNull();
	});

	it("counts the budget per UTC day", async (): Promise<void> => {
		const client = counterClient();
		await llmBudgetCreate(client, 1).take(NOW);

		expect(client.counts.get(llmBudgetKey(NOW))).toBe(1);
		expect(llmBudgetKey(NOW)).toBe("llm-budget:2026-11-01");
	});
});
