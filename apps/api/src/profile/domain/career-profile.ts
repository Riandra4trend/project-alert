import type { TCareerProfileFields } from "@app/schemas";
import { Context, type Effect } from "effect";
import type { EDatabase } from "#/shared/errors.ts";
import { REPO_TAG } from "#/shared/repo-tags.ts";
import type { TServiceId } from "#/shared/service-id.ts";

export type TCareerProfileRecord = TCareerProfileFields & {
	userId: string;
	updatedAt: Date;
};

export type TCareerProfileRepo = {
	findByUserId: (
		userId: string,
	) => Effect.Effect<TCareerProfileRecord | null, EDatabase>;
	upsert: (
		fields: TCareerProfileFields,
		userId: string,
	) => Effect.Effect<TCareerProfileRecord, EDatabase>;
};

export type TCareerProfileRepoId = TServiceId<typeof REPO_TAG.CAREER_PROFILE>;

export const CareerProfileRepo = Context.Service<
	TCareerProfileRepoId,
	TCareerProfileRepo
>(REPO_TAG.CAREER_PROFILE);
