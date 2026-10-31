import type { TCareerProfile } from "@app/schemas";
import { Effect } from "effect";
import {
	CareerProfileRepo,
	type TCareerProfileRepoId,
} from "#/profile/domain/career-profile.ts";
import { toCareerProfileDto } from "#/profile/application/to-career-profile-dto.ts";
import type { EDatabase } from "#/shared/errors.ts";

export const profileGet = Effect.fn("profileGet")(function* (
	userId: string,
): Effect.fn.Return<TCareerProfile, EDatabase, TCareerProfileRepoId> {
	const repo = yield* CareerProfileRepo;
	const record = yield* repo.findByUserId(userId);

	return toCareerProfileDto(record);
});
