import { randomUUID } from "node:crypto";
import { A } from "@mobily/ts-belt";
import { and, desc, eq, inArray } from "drizzle-orm";
import { Effect } from "effect";
import { match, P } from "ts-pattern";
import {
	NotificationPreferenceRepo,
	type TNotificationPreferenceRepoId,
} from "#/notification/domain/notification-preference.ts";
import { DbService, type TDbServiceId } from "#/platform/db/db-service.ts";
import {
	notification,
	notificationDelivery,
	opportunityMatch,
} from "#/platform/db/tables/notification.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";
import type { TDemoMatchRef } from "#/scripts/demo/demo-alert-parts.ts";
import { demoAlertPlanOf } from "#/scripts/demo/demo-alert-plan.ts";
import { DEMO_SOURCE_IDS } from "#/scripts/demo/demo-constants.ts";
import type { TDemoPerson } from "#/scripts/demo/demo-people.ts";

type TAlertServices = TDbServiceId | TNotificationPreferenceRepoId;

const REFS_LIMIT = 60;

const personAlertsCreate = (
	person: TDemoPerson,
	now: Date,
): Effect.Effect<number, never, TAlertServices> =>
	Effect.gen(function* () {
		const { db } = yield* DbService;
		const preferences = yield* NotificationPreferenceRepo;
		const refs: readonly TDemoMatchRef[] = yield* Effect.promise(() =>
			db
				.select({
					matchId: opportunityMatch.id,
					opportunityId: opportunityMatch.opportunityId,
					firstSeenAt: opportunity.firstSeenAt,
				})
				.from(opportunityMatch)
				.innerJoin(
					opportunity,
					eq(opportunity.id, opportunityMatch.opportunityId),
				)
				.where(
					and(
						eq(opportunityMatch.userId, person.userId),
						inArray(opportunity.sourceId, [...DEMO_SOURCE_IDS]),
					),
				)
				.orderBy(desc(opportunity.firstSeenAt))
				.limit(REFS_LIMIT),
		);
		const plan = demoAlertPlanOf(
			{
				userId: person.userId,
				frequency: person.persona.preference.frequency,
				spec: person.persona.alerts,
			},
			refs,
			now,
			randomUUID,
		);
		yield* match(A.isEmpty(plan.deliveries))
			.with(true, () => Effect.void)
			.otherwise(() =>
				Effect.promise(() =>
					db.insert(notificationDelivery).values([...plan.deliveries]),
				),
			);
		yield* match(A.isEmpty(plan.notifications))
			.with(true, () => Effect.void)
			.otherwise(() =>
				Effect.promise(() =>
					db.insert(notification).values([...plan.notifications]),
				),
			);
		yield* match(plan.lastDigestAt)
			.with(P.nullish, () => Effect.void)
			.otherwise((at) =>
				preferences.digestMark(person.userId, at).pipe(Effect.orDie),
			);
		return plan.notifications.length;
	});

export const demoAlertsCreate = (
	people: readonly TDemoPerson[],
	now: Date,
): Effect.Effect<number, never, TAlertServices> =>
	Effect.gen(function* () {
		const counts = yield* Effect.forEach(people, (person) =>
			personAlertsCreate(person, now),
		);
		return A.reduce(counts, 0, (total, count): number => total + count);
	});
