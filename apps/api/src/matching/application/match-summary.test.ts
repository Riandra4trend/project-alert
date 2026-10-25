import type { TMatchSummary } from "@app/schemas";
import { Effect, Layer } from "effect";
import { describe, expect, it, vi } from "vitest";
import { matchWorldCreate } from "#/matching/application/match-fakes.test-support.ts";
import { matchSummary } from "#/matching/application/match-summary.ts";
import { PROFILE } from "#/matching/domain/match-fixtures.test-support.ts";
import {
	MatchRepo,
	type TMatchRepo,
} from "#/matching/domain/match-repository.ts";

const COUNTS = { total: 4, last7Days: 2, jobs: 3, projects: 1 };

type TSummaryRun = {
	summary: TMatchSummary;
	counts: TMatchRepo["counts"];
};

const summaryFor = async (
	alertUserIds: readonly string[],
): Promise<TSummaryRun> => {
	const world = matchWorldCreate({
		opportunities: [],
		profiles: [],
		alertUserIds,
		existing: [],
	});
	const counts = vi.fn<TMatchRepo["counts"]>(() => Effect.succeed(COUNTS));
	const repo = Layer.succeed(
		MatchRepo,
		MatchRepo.of({
			insertMany: vi.fn(),
			markMatched: vi.fn(),
			list: vi.fn(),
			counts,
			feedbackSet: vi.fn(),
		}),
	);
	const summary = await Effect.runPromise(
		matchSummary(PROFILE.userId).pipe(
			Effect.provide(repo),
			Effect.provide(world.layer),
		),
	);
	return { summary, counts };
};

describe("matchSummary", () => {
	it("returns the user's totals with alerts enabled for entitled plans", async (): Promise<void> => {
		const { summary, counts } = await summaryFor([PROFILE.userId]);

		expect(summary).toEqual({ ...COUNTS, alertsEnabled: true });
		expect(counts).toHaveBeenCalledWith(PROFILE.userId, expect.any(Date));
	});

	it("reports alerts disabled for free users", async (): Promise<void> => {
		const { summary } = await summaryFor([]);

		expect(summary.alertsEnabled).toBe(false);
	});
});
