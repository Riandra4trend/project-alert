import { inArray, like } from "drizzle-orm";
import { Effect } from "effect";
import { DbService, type TDbServiceId } from "#/platform/db/db-service.ts";
import { user } from "#/platform/db/tables/auth.ts";
import { billingEvent } from "#/platform/db/tables/billing.ts";
import { opportunity } from "#/platform/db/tables/opportunity.ts";
import { source } from "#/platform/db/tables/source.ts";
import {
	DEMO_EMAIL_SUFFIX,
	DEMO_REFERENCE_PREFIX,
	DEMO_SOURCE_IDS,
} from "#/scripts/demo/demo-constants.ts";

export type TDemoResetOutcome = {
	users: number;
	opportunities: number;
	sources: number;
	billingEvents: number;
};

const LIKE_ANY = "%";

export const demoReset = (): Effect.Effect<
	TDemoResetOutcome,
	never,
	TDbServiceId
> =>
	Effect.gen(function* () {
		const { db } = yield* DbService;
		const users = yield* Effect.promise(() =>
			db
				.delete(user)
				.where(like(user.email, `${LIKE_ANY}${DEMO_EMAIL_SUFFIX}`))
				.returning({ id: user.id }),
		);
		const opportunities = yield* Effect.promise(() =>
			db
				.delete(opportunity)
				.where(inArray(opportunity.sourceId, [...DEMO_SOURCE_IDS]))
				.returning({ id: opportunity.id }),
		);
		const sources = yield* Effect.promise(() =>
			db
				.delete(source)
				.where(inArray(source.id, [...DEMO_SOURCE_IDS]))
				.returning({ id: source.id }),
		);
		const billingEvents = yield* Effect.promise(() =>
			db
				.delete(billingEvent)
				.where(
					like(billingEvent.eventId, `${DEMO_REFERENCE_PREFIX}${LIKE_ANY}`),
				)
				.returning({ id: billingEvent.id }),
		);
		return {
			users: users.length,
			opportunities: opportunities.length,
			sources: sources.length,
			billingEvents: billingEvents.length,
		};
	});
