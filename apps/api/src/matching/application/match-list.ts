import type { TMatch, TMatchList, TMatchListInput } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { Clock, Effect } from "effect";
import { toMatchDto } from "#/matching/application/to-match-dto.ts";
import {
	MatchRepo,
	type TMatchRepoId,
} from "#/matching/domain/match-repository.ts";
import type { EDatabase } from "#/shared/errors.ts";
import {
	EntitlementService,
	type TEntitlementServiceId,
} from "#/subscription/index.ts";

export const matchList = Effect.fn("matchList")(function* (
	input: TMatchListInput,
	userId: string,
): Effect.fn.Return<
	TMatchList,
	EDatabase,
	TMatchRepoId | TEntitlementServiceId
> {
	const matchRepo = yield* MatchRepo;
	const entitlements = yield* EntitlementService;
	const [page, grant] = yield* Effect.all([
		matchRepo.list(input, userId),
		entitlements.forUser(userId),
	]);
	const now = new Date(yield* Clock.currentTimeMillis);
	return {
		items: A.map(
			page.items,
			(row): TMatch =>
				toMatchDto(row, now, grant.entitlements.matchExplanations),
		),
		total: page.total,
		page: input.page,
		pageSize: input.pageSize,
	};
});
