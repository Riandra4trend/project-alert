import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import {
	SOURCE_HEALTH,
	SOURCE_STATUS,
	type TNotificationStats,
	type TOpportunityStats,
	type TSource,
	type TSubscriptionStats,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { describe, expect, it } from "vitest";
import {
	deliveryStatList,
	opportunityStatList,
	sourceStatList,
	subscriptionStatList,
} from "#/routes/_authenticated/operations/_utils/overview-stats.ts";
import {
	isSourcePaused,
	sortFailingFirst,
	summarizeSources,
} from "#/routes/_authenticated/operations/_utils/source-summary.ts";
import { TONE } from "#/routes/_authenticated/operations/_utils/tone.ts";

const source = (patch: Partial<TSource>): TSource => ({
	id: "src",
	name: "Source",
	category: "job_portal",
	opportunityTypes: ["job"],
	websiteUrl: "https://example.com",
	attribution: null,
	listingUrl: null,
	accessMethod: "api",
	adapter: "adapter",
	termsUrl: null,
	enabled: true,
	status: SOURCE_STATUS.ACTIVE,
	health: SOURCE_HEALTH.HEALTHY,
	intervalMinutes: 60,
	maxPages: 1,
	maxRecords: 1,
	concurrency: 1,
	rateLimitPerMinute: 1,
	timeoutMs: 1000,
	failureThreshold: 3,
	config: {},
	credentialsRequired: false,
	credentialsConfigured: false,
	consecutiveFailures: 0,
	lastRunAt: null,
	lastSuccessAt: null,
	lastError: null,
	nextRunAt: null,
	opportunityCount: 0,
	runs7d: 0,
	successRate7d: null,
	updatedAt: "2026-01-01T00:00:00.000Z",
	...patch,
});

describe("source summary", () => {
	const sources = [
		source({ id: "a", name: "Alpha" }),
		source({
			id: "b",
			name: "Beta",
			health: SOURCE_HEALTH.FAILING,
			lastError: "boom",
			consecutiveFailures: 2,
		}),
		source({
			id: "c",
			name: "Gamma",
			health: SOURCE_HEALTH.FAILING,
			lastError: "worse",
			consecutiveFailures: 5,
		}),
		source({
			id: "d",
			name: "Delta",
			health: SOURCE_HEALTH.DEGRADED,
			lastError: "slow",
		}),
		source({ id: "e", name: "Eps", enabled: false }),
		source({
			id: "f",
			name: "Phi",
			status: SOURCE_STATUS.PAUSED,
			health: SOURCE_HEALTH.IDLE,
		}),
	];

	it("sorts failing sources first, then by failures and name", (): void => {
		expect(A.map(sortFailingFirst(sources), (item) => item.id)).toEqual([
			"c",
			"b",
			"d",
			"f",
			"a",
			"e",
		]);
	});

	it("counts health among running sources and paused separately", (): void => {
		const summary = summarizeSources(sources);
		expect(summary).toMatchObject({
			healthy: 1,
			degraded: 1,
			failing: 2,
			paused: 2,
		});
		expect(A.map(summary.attention, (item) => item.id)).toEqual([
			"c",
			"b",
			"d",
		]);
	});

	it("treats disabled or non-active sources as paused", (): void => {
		expect(isSourcePaused(source({ enabled: false }))).toBe(true);
		expect(isSourcePaused(source({}))).toBe(false);
	});
});

describe("overview stats", () => {
	it("builds tile stats and flags problems", (): void => {
		const opportunities: TOpportunityStats = {
			total: 10,
			active: 8,
			jobs: 6,
			projects: 4,
			newLast24h: 2,
			duplicates: 1,
			suspect: 3,
			hidden: 0,
			pendingMatch: 4,
			bySource: [],
		};
		const deliveries: TNotificationStats = {
			byStatus24h: [],
			deliveries24h: 5,
			failures24h: 0,
			successRate24h: 1,
			pendingDigest: 2,
			queued: 1,
			matches24h: 3,
		};
		const subscriptions: TSubscriptionStats = {
			users: 9,
			byStatus: [],
			byPlan: [],
			activePaid: 3,
			trialing: 2,
			monthlyRecurringCents: 2_900,
			currency: "USD",
			billingEventsFailed: 0,
		};
		expect(A.length(opportunityStatList(opportunities))).toBe(6);
		expect(opportunityStatList(opportunities)[4]).toMatchObject({
			label: M.STAT_SUSPECT,
			tone: TONE.WARNING,
		});
		expect(deliveryStatList(deliveries)[1]?.tone).toBeUndefined();
		expect(subscriptionStatList(subscriptions)[2]?.value).toBe("$29.00");
		const sourceStats = sourceStatList(
			summarizeSources([source({ health: SOURCE_HEALTH.FAILING })]),
		);
		expect(sourceStats[2]).toMatchObject({ value: "1", tone: TONE.NEGATIVE });
	});
});
