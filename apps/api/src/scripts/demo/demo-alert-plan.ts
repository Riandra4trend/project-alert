import {
	ALERT_FREQUENCY,
	NOTIFICATION_KIND,
	NOTIFICATION_STATUS,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { match } from "ts-pattern";
import {
	baseOf,
	createdAtOf,
	DEMO_ALERT_TIMING,
	DEMO_FIRST_ATTEMPT,
	deliveryOf,
	failedOf,
	plansMerged,
	sentOf,
	skippedOf,
	type TDemoAlertPlan,
	type TDemoAlertSubject,
	type TDemoMatchRef,
	type TNotificationInsert,
} from "#/scripts/demo/demo-alert-parts.ts";

const SKIPPED_COUNT = 1;

const instantPlanOf = (
	subject: TDemoAlertSubject,
	refs: readonly TDemoMatchRef[],
	now: Date,
	idCreate: () => string,
): TDemoAlertPlan => {
	const freshFrom = now.getTime() - DEMO_ALERT_TIMING.FRESH_MS;
	const fresh = A.filter(
		refs,
		(ref): boolean => ref.firstSeenAt.getTime() > freshFrom,
	);
	const older = A.filter(
		refs,
		(ref): boolean => ref.firstSeenAt.getTime() <= freshFrom,
	);
	const reason = subject.spec.skip;
	const skipped =
		reason === null
			? []
			: A.map(
					A.take(A.drop(older, subject.spec.sent), SKIPPED_COUNT),
					(ref): TDemoAlertPlan => skippedOf(subject.userId, ref, reason),
				);
	return plansMerged([
		...A.map(
			A.take(older, subject.spec.sent),
			(ref): TDemoAlertPlan => sentOf(subject.userId, ref, idCreate),
		),
		...A.map(
			A.take(fresh, subject.spec.failed),
			(ref): TDemoAlertPlan => failedOf(subject.userId, ref, idCreate),
		),
		...skipped,
	]);
};

const digestPlanOf = (
	subject: TDemoAlertSubject,
	refs: readonly TDemoMatchRef[],
	now: Date,
	idCreate: () => string,
): TDemoAlertPlan => {
	const gapMs =
		subject.frequency === ALERT_FREQUENCY.WEEKLY
			? DEMO_ALERT_TIMING.WEEKLY_MS
			: DEMO_ALERT_TIMING.DAILY_MS;
	const lastDigestAt = new Date(now.getTime() - gapMs);
	const sent = A.take(
		A.filter(
			refs,
			(ref): boolean => createdAtOf(ref).getTime() < lastDigestAt.getTime(),
		),
		subject.spec.sent,
	);
	const pending = A.map(
		A.take(
			A.filter(
				refs,
				(ref): boolean => ref.firstSeenAt.getTime() > lastDigestAt.getTime(),
			),
			subject.spec.pending,
		),
		(ref): TNotificationInsert =>
			baseOf(subject.userId, ref, NOTIFICATION_KIND.DIGEST),
	);
	const deliveryId = idCreate();
	return A.isEmpty(sent)
		? { deliveries: [], notifications: pending, lastDigestAt: null }
		: {
				deliveries: [
					deliveryOf(
						subject.userId,
						deliveryId,
						NOTIFICATION_KIND.DIGEST,
						sent.length,
						lastDigestAt,
					),
				],
				notifications: [
					...A.map(
						sent,
						(ref): TNotificationInsert => ({
							...baseOf(subject.userId, ref, NOTIFICATION_KIND.DIGEST),
							status: NOTIFICATION_STATUS.SENT,
							attempts: DEMO_FIRST_ATTEMPT,
							deliveryId,
							sentAt: lastDigestAt,
							updatedAt: lastDigestAt,
						}),
					),
					...pending,
				],
				lastDigestAt,
			};
};

export const demoAlertPlanOf = (
	subject: TDemoAlertSubject,
	refs: readonly TDemoMatchRef[],
	now: Date,
	idCreate: () => string,
): TDemoAlertPlan =>
	match(subject.frequency)
		.with(
			ALERT_FREQUENCY.INSTANT,
			(): TDemoAlertPlan => instantPlanOf(subject, refs, now, idCreate),
		)
		.otherwise(
			(): TDemoAlertPlan => digestPlanOf(subject, refs, now, idCreate),
		);
