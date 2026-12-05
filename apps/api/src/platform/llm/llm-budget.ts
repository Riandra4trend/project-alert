import { CACHE_KEY_SEPARATOR, type TCacheClient } from "@app/cache";
import { A } from "@mobily/ts-belt";

export type TLlmBudget = {
	take: (now: Date) => Promise<boolean>;
};

type TBudgetClient = Pick<TCacheClient, "incr" | "expire">;

const LLM_BUDGET_NAMESPACE = "llm-budget";
const DAY_KEY_LENGTH = 10;
const FIRST_REQUEST = 1;
const BUDGET_TTL_SECONDS = 172_800;

export const llmBudgetKey = (now: Date): string =>
	A.join(
		[LLM_BUDGET_NAMESPACE, now.toISOString().slice(0, DAY_KEY_LENGTH)],
		CACHE_KEY_SEPARATOR,
	);

export const llmBudgetCreate = (
	client: TBudgetClient,
	dailyLimit: number,
): TLlmBudget => ({
	take: async (now: Date): Promise<boolean> => {
		const key = llmBudgetKey(now);
		const used = await client.incr(key);
		await (used === FIRST_REQUEST
			? client.expire(key, BUDGET_TTL_SECONDS)
			: Promise.resolve(0));
		return used <= dailyLimit;
	},
});
