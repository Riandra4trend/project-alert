import type { TPlan, TPlanUpdateInput } from "@app/schemas";
import { Context, type Effect } from "effect";
import type { EDatabase } from "#/shared/errors.ts";
import { REPO_TAG } from "#/shared/repo-tags.ts";
import type { TServiceId } from "#/shared/service-id.ts";

export const PLAN_SCOPE = {
	ACTIVE: "active",
	ALL: "all",
} as const;

export type TPlanScope = (typeof PLAN_SCOPE)[keyof typeof PLAN_SCOPE];

export type TPlanRepo = {
	list: (scope: TPlanScope) => Effect.Effect<readonly TPlan[], EDatabase>;
	findByCode: (code: string) => Effect.Effect<TPlan | null, EDatabase>;
	insertMissing: (plans: readonly TPlan[]) => Effect.Effect<number, EDatabase>;
	update: (input: TPlanUpdateInput) => Effect.Effect<TPlan | null, EDatabase>;
};

export type TPlanRepoId = TServiceId<typeof REPO_TAG.PLAN>;

export const PlanRepo = Context.Service<TPlanRepoId, TPlanRepo>(REPO_TAG.PLAN);
