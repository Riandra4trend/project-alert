import { randomBytes } from "node:crypto";
import {
	ALERT_FREQUENCY,
	BILLING_PROVIDER,
	OPPORTUNITY_TYPE,
	PLAN_CODE,
	SENIORITY,
	SUBSCRIPTION_STATUS,
} from "@app/schemas";
import { Effect } from "effect";
import { DbService, type TDbServiceId } from "#/platform/db/db-service.ts";
import { careerProfile } from "#/platform/db/tables/career-profile.ts";
import { notificationPreference } from "#/platform/db/tables/notification.ts";
import { subscription } from "#/platform/db/tables/subscription.ts";

const DEMO_PERIOD_MS = 30 * 86_400_000;
const TOKEN_BYTES = 32;
const TOKEN_ENCODING = "base64url";

const DEMO_PROFILE = {
	headline: "Senior full-stack engineer",
	summary:
		"Builds web products with TypeScript and Python, from the database to the interface.",
	skills: ["typescript", "react", "node_js", "python", "postgresql", "aws"],
	keywords: ["engineer", "developer", "full stack"],
	seniority: SENIORITY.SENIOR,
	yearsExperience: 8,
	matchThreshold: 35,
	opportunityTypes: [OPPORTUNITY_TYPE.JOB, OPPORTUNITY_TYPE.FREELANCE_PROJECT],
} as const;

export const demoSubscriberSeed = (
	userId: string,
): Effect.Effect<void, never, TDbServiceId> =>
	Effect.gen(function* () {
		const { db } = yield* DbService;
		const now = new Date();

		yield* Effect.promise(() =>
			db
				.insert(careerProfile)
				.values({
					userId,
					...DEMO_PROFILE,
					skills: [...DEMO_PROFILE.skills],
					keywords: [...DEMO_PROFILE.keywords],
					opportunityTypes: [...DEMO_PROFILE.opportunityTypes],
				})
				.onConflictDoNothing(),
		);

		yield* Effect.promise(() =>
			db
				.insert(subscription)
				.values({
					userId,
					planCode: PLAN_CODE.PRO,
					status: SUBSCRIPTION_STATUS.ACTIVE,
					provider: BILLING_PROVIDER.DEVELOPMENT,
					currentPeriodStart: now,
					currentPeriodEnd: new Date(now.getTime() + DEMO_PERIOD_MS),
				})
				.onConflictDoNothing(),
		);

		yield* Effect.promise(() =>
			db
				.insert(notificationPreference)
				.values({
					userId,
					frequency: ALERT_FREQUENCY.INSTANT,
					unsubscribeToken: randomBytes(TOKEN_BYTES).toString(TOKEN_ENCODING),
				})
				.onConflictDoNothing(),
		);
	});
