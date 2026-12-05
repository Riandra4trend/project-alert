import {
	ALERT_FREQUENCY,
	BILLING_INTERVAL,
	NOTIFICATION_CHANNEL,
	PLAN_CODE,
	type TPlan,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { Effect, Layer } from "effect";
import { describe, expect, it, vi } from "vitest";
import { planCatalogEnsure } from "#/subscription/application/plan-catalog-ensure.ts";
import { PlanRepo } from "#/subscription/domain/plan.ts";
import { PLAN_CATALOG } from "#/subscription/domain/plan-catalog.ts";

const tableOf = (rows: readonly TPlan[]): Map<string, TPlan> =>
	new Map(A.map(rows, (row): [string, TPlan] => [row.code, row]));

const layerOf = (
	table: Map<string, TPlan>,
): Layer.Layer<typeof PlanRepo.Identifier> =>
	Layer.succeed(
		PlanRepo,
		PlanRepo.of({
			list: vi.fn(),
			findByCode: vi.fn(),
			update: vi.fn(),
			insertMissing: (plans) =>
				Effect.sync((): number => {
					const missing = A.filter(
						plans,
						(plan): boolean => !table.has(plan.code),
					);
					A.forEach(missing, (plan): void => {
						table.set(plan.code, plan);
					});
					return missing.length;
				}),
		}),
	);

describe("planCatalogEnsure", () => {
	it("inserts every catalog plan into an empty table", async (): Promise<void> => {
		const table = tableOf([]);

		const inserted = await Effect.runPromise(
			planCatalogEnsure().pipe(Effect.provide(layerOf(table))),
		);

		expect(inserted).toBe(3);
		expect(table.get(PLAN_CODE.PRO)).toEqual(PLAN_CATALOG[PLAN_CODE.PRO]);
	});

	it("never overwrites a plan an admin already edited", async (): Promise<void> => {
		const edited: TPlan = {
			...PLAN_CATALOG[PLAN_CODE.PRO],
			priceCents: 1_900,
			active: false,
		};
		const table = tableOf([edited]);

		const inserted = await Effect.runPromise(
			planCatalogEnsure().pipe(Effect.provide(layerOf(table))),
		);

		expect(inserted).toBe(2);
		expect(table.get(PLAN_CODE.PRO)).toEqual(edited);
	});
});

describe("PLAN_CATALOG", () => {
	it("holds the initial plan values", (): void => {
		expect(PLAN_CATALOG[PLAN_CODE.FREE]).toEqual(
			expect.objectContaining({
				priceCents: 0,
				interval: BILLING_INTERVAL.NONE,
				entitlements: {
					alerts: false,
					instantAlerts: false,
					alertFrequencies: [],
					channels: [],
					maxSavedOpportunities: 10,
					maxSavedSearches: 1,
					listingDelayHours: 24,
					matchExplanations: false,
					dailyAlertCap: 0,
					discoverySearches: 2,
					discoveryMonitoring: false,
					discoveryResults: 50,
				},
			}),
		);
		expect(PLAN_CATALOG[PLAN_CODE.PRO]).toEqual(
			expect.objectContaining({
				priceCents: 1_200,
				interval: BILLING_INTERVAL.MONTH,
				trialDays: 7,
			}),
		);
		expect(PLAN_CATALOG[PLAN_CODE.PRO_ANNUAL]).toEqual(
			expect.objectContaining({
				priceCents: 12_000,
				interval: BILLING_INTERVAL.YEAR,
				trialDays: 7,
			}),
		);
		expect(PLAN_CATALOG[PLAN_CODE.PRO].entitlements).toEqual({
			alerts: true,
			instantAlerts: true,
			alertFrequencies: [
				ALERT_FREQUENCY.INSTANT,
				ALERT_FREQUENCY.DAILY,
				ALERT_FREQUENCY.WEEKLY,
			],
			channels: [NOTIFICATION_CHANNEL.EMAIL],
			maxSavedOpportunities: null,
			maxSavedSearches: 10,
			listingDelayHours: 0,
			matchExplanations: true,
			dailyAlertCap: 50,
			discoverySearches: 25,
			discoveryMonitoring: true,
			discoveryResults: 1_000,
		});
	});
});
