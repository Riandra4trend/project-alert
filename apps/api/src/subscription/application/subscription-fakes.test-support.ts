import type { TActivityEntry } from "@app/activity";
import { A, D } from "@mobily/ts-belt";
import { BILLING_PROVIDER, PLAN_CODE, type TPlan } from "@app/schemas";
import { Effect, Layer } from "effect";
import { match } from "ts-pattern";
import { vi } from "vitest";
import { PLAN_CATALOG_LIST } from "#/subscription/domain/plan-catalog.ts";
import {
	PLAN_SCOPE,
	PlanRepo,
	type TPlanRepoId,
} from "#/subscription/domain/plan.ts";
import {
	SubscriptionRepo,
	type TSubscriptionEventDraft,
	type TSubscriptionRepoId,
	type TSubscriptionRow,
	type TSubscriptionState,
} from "#/subscription/domain/subscription.ts";
import {
	JobQueueService,
	type TJobQueueServiceId,
} from "#/platform/queue/job-queue.ts";
import {
	ActivityRecorder,
	type TActivityRecorderId,
} from "#/shared/activity-recorder.ts";

export const USER_ID = "user-1";
export const NOW_MS = Date.now();
const DAY_MS = 86_400_000;

export const daysFromNow = (days: number): Date =>
	new Date(NOW_MS + days * DAY_MS);

export const subscriptionRowOf = (
	state: Partial<TSubscriptionState> & Pick<TSubscriptionState, "status">,
	userId: string = USER_ID,
): TSubscriptionRow => ({
	id: `sub-${userId}`,
	userId,
	provider: BILLING_PROVIDER.DEVELOPMENT,
	planCode: PLAN_CODE.PRO,
	currentPeriodStart: null,
	currentPeriodEnd: null,
	trialEndsAt: null,
	trialUsedAt: null,
	cancelAtPeriodEnd: false,
	canceledAt: null,
	endedAt: null,
	createdAt: new Date(NOW_MS),
	updatedAt: new Date(NOW_MS),
	...state,
});

export type TMemoryStore = {
	subscriptions: Map<string, TSubscriptionRow>;
	events: TSubscriptionEventDraft[];
	activities: TActivityEntry[];
	published: unknown[];
};

export type TSubscriptionTestServices =
	| TSubscriptionRepoId
	| TPlanRepoId
	| TActivityRecorderId
	| TJobQueueServiceId;

export const memoryStoreOf = (
	rows: readonly TSubscriptionRow[] = [],
): TMemoryStore => ({
	subscriptions: new Map(
		A.map(rows, (row): [string, TSubscriptionRow] => [row.userId, row]),
	),
	events: [],
	activities: [],
	published: [],
});

const rowInsert = (
	store: TMemoryStore,
	row: TSubscriptionRow,
): TSubscriptionRow | null =>
	match(store.subscriptions.has(row.userId))
		.with(true, (): null => null)
		.otherwise((): TSubscriptionRow => {
			store.subscriptions.set(row.userId, row);
			return row;
		});

const rowUpdate = (
	store: TMemoryStore,
	id: string,
	state: TSubscriptionState,
): TSubscriptionRow => {
	const existing = A.find(
		[...store.subscriptions.values()],
		(row): boolean => row.id === id,
	) as TSubscriptionRow;
	const row = D.merge(existing, state);
	store.subscriptions.set(row.userId, row);
	return row;
};

export const subscriptionTestLayer = (
	store: TMemoryStore,
	plans: readonly TPlan[] = PLAN_CATALOG_LIST,
): Layer.Layer<TSubscriptionTestServices> =>
	Layer.mergeAll(
		Layer.succeed(
			SubscriptionRepo,
			SubscriptionRepo.of({
				findByUserId: (userId) =>
					Effect.succeed(store.subscriptions.get(userId) ?? null),
				findByUserIds: (userIds) =>
					Effect.succeed(
						A.filterMap(userIds, (userId): TSubscriptionRow | undefined =>
							store.subscriptions.get(userId),
						),
					),
				insert: (userId, state, provider) =>
					Effect.sync((): TSubscriptionRow | null =>
						rowInsert(store, { ...subscriptionRowOf(state, userId), provider }),
					),
				update: (id, state) =>
					Effect.sync((): TSubscriptionRow => rowUpdate(store, id, state)),
				eventInsert: (draft) =>
					Effect.sync((): void => {
						store.events.push(draft);
					}),
				listLapsed: vi.fn(),
				stats: vi.fn(),
			}),
		),
		Layer.succeed(
			PlanRepo,
			PlanRepo.of({
				list: (scope) =>
					Effect.succeed(
						scope === PLAN_SCOPE.ALL
							? plans
							: A.filter(plans, (plan): boolean => plan.active),
					),
				findByCode: (code) =>
					Effect.succeed(
						A.find(plans, (plan): boolean => plan.code === code) ?? null,
					),
				insertMissing: vi.fn(),
				update: vi.fn(),
			}),
		),
		Layer.succeed(
			ActivityRecorder,
			ActivityRecorder.of({
				insert: (entry) =>
					Effect.sync((): void => {
						store.activities.push(entry);
					}),
			}),
		),
		Layer.succeed(
			JobQueueService,
			JobQueueService.of({
				publish: (name, payload) =>
					Effect.sync((): void => {
						store.published.push({ name, payload });
					}),
			}),
		),
	);
