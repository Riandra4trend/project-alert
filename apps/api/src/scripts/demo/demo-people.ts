import { randomUUID } from "node:crypto";
import { ROLE } from "@app/permissions";
import {
	BILLING_EVENT_STATUS,
	BILLING_PROVIDER,
	type TBillingEventType,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { Effect } from "effect";
import { presentOnly } from "#/source/domain/normalization/present.ts";
import { match, P } from "ts-pattern";
import type { TAuthServiceId } from "#/auth/infrastructure/auth-service.ts";
import { unsubscribeTokenCreate } from "#/notification/application/preference-support.ts";
import {
	NotificationPreferenceRepo,
	type TNotificationPreferenceRepoId,
} from "#/notification/domain/notification-preference.ts";
import { DbService, type TDbServiceId } from "#/platform/db/db-service.ts";
import { billingEvent } from "#/platform/db/tables/billing.ts";
import {
	subscription,
	subscriptionEvent,
} from "#/platform/db/tables/subscription.ts";
import {
	CareerProfileRepo,
	type TCareerProfileRepoId,
} from "#/profile/domain/career-profile.ts";
import { profileFieldsNormalize } from "#/profile/domain/profile-normalize.ts";
import {
	DEMO_REFERENCE_PREFIX,
	DEMO_SOURCE_METADATA,
} from "#/scripts/demo/demo-constants.ts";
import type { TDemoPersona } from "#/scripts/demo/demo-persona-kit.ts";
import { DEMO_PERSONAS } from "#/scripts/demo/demo-personas.ts";
import type {
	TDemoSubscriptionPlan,
	TDemoSubscriptionRow,
} from "#/scripts/demo/demo-subscription-parts.ts";
import { demoSubscriptionPlanOf } from "#/scripts/demo/demo-subscription-plans.ts";
import { userEnsure } from "#/scripts/seed-users.ts";

export type TDemoPerson = {
	persona: TDemoPersona;
	userId: string;
};

type TPeopleServices =
	| TDbServiceId
	| TAuthServiceId
	| TCareerProfileRepoId
	| TNotificationPreferenceRepoId;

const EVENT_SEPARATOR = "-";

type TBilledEvent = {
	type: TBillingEventType;
	at: Date;
};

const billedEventsOf = (plan: TDemoSubscriptionPlan): readonly TBilledEvent[] =>
	presentOnly(
		A.map(plan.events, (event): TBilledEvent | null =>
			event.billing === null ? null : { type: event.billing, at: event.at },
		),
	);

const subscriptionCreate = (
	row: TDemoSubscriptionRow,
	plan: TDemoSubscriptionPlan,
	userId: string,
	reference: string,
	now: Date,
): Effect.Effect<void, never, TDbServiceId> =>
	Effect.gen(function* () {
		const { db } = yield* DbService;
		const subscriptionId = randomUUID();
		const billed = billedEventsOf(plan);
		yield* Effect.promise(() =>
			db
				.insert(subscription)
				.values({ ...row, id: subscriptionId, userId, updatedAt: now }),
		);
		yield* Effect.promise(() =>
			db.insert(subscriptionEvent).values([
				...A.map(plan.events, (event) => ({
					subscriptionId,
					userId,
					type: event.type,
					fromStatus: event.from,
					toStatus: event.to,
					cause: event.cause,
					createdAt: event.at,
				})),
			]),
		);
		yield* match(A.isEmpty(billed))
			.with(true, () => Effect.void)
			.otherwise(() =>
				Effect.promise(() =>
					db.insert(billingEvent).values([
						...A.map(billed, (event) => ({
							provider: BILLING_PROVIDER.DEVELOPMENT,
							eventId: `${DEMO_REFERENCE_PREFIX}${reference}${EVENT_SEPARATOR}${event.type}`,
							type: event.type,
							payload: {
								...DEMO_SOURCE_METADATA,
								userId,
								planCode: row.planCode,
							},
							status: BILLING_EVENT_STATUS.PROCESSED,
							receivedAt: event.at,
							processedAt: event.at,
						})),
					]),
				),
			);
	});

const personCreate = (
	persona: TDemoPersona,
	password: string,
	now: Date,
): Effect.Effect<TDemoPerson, never, TPeopleServices> =>
	Effect.gen(function* () {
		const profiles = yield* CareerProfileRepo;
		const preferences = yield* NotificationPreferenceRepo;
		const userId = yield* userEnsure({
			name: persona.name,
			email: persona.email,
			password,
			role: ROLE.VIEWER,
		});
		yield* profiles.upsert(profileFieldsNormalize(persona.profile), userId);
		yield* preferences.upsert(
			userId,
			persona.preference,
			unsubscribeTokenCreate(),
		);
		const plan = demoSubscriptionPlanOf(persona.plan, persona.key, now);
		yield* match(plan.row)
			.with(P.nullish, () => Effect.void)
			.otherwise((row) =>
				subscriptionCreate(row, plan, userId, persona.key, now),
			);
		return { persona, userId };
	}).pipe(Effect.orDie);

export const demoPeopleCreate = (
	password: string,
	now: Date,
): Effect.Effect<readonly TDemoPerson[], never, TPeopleServices> =>
	Effect.forEach(DEMO_PERSONAS, (persona) =>
		personCreate(persona, password, now),
	);
