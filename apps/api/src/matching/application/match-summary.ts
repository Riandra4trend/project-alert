import type { TMatchSummary } from "@app/schemas";
import { Clock, Effect } from "effect";
import {
	MatchRepo,
	type TMatchRepoId,
} from "#/matching/domain/match-repository.ts";
import type { EDatabase } from "#/shared/errors.ts";
import {
	EntitlementService,
	type TEntitlementServiceId,
} from "#/subscription/index.ts";

const RECENT_WINDOW_MS = 7 * 86_400_000;

export const matchSummary = Effect.fn("matchSummary")(function* (
	userId: string,
): Effect.fn.Return<
	TMatchSummary,
	EDatabase,
	TMatchRepoId | TEntitlementServiceId
> {
	const matchRepo = yield* MatchRepo;
	const entitlements = yield* EntitlementService;
	const now = yield* Clock.currentTimeMillis;
	const [counts, grant] = yield* Effect.all([
		matchRepo.counts(userId, new Date(now - RECENT_WINDOW_MS)),
		entitlements.forUser(userId),
	]);
	return {
		total: counts.total,
		last7Days: counts.last7Days,
		jobs: counts.jobs,
		projects: counts.projects,
		alertsEnabled: grant.entitlements.alerts,
	};
});
