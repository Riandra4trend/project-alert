import { A } from "@mobily/ts-belt";
import { Effect } from "effect";
import { activityModule } from "#/activity/index.ts";
import { noteModule, type TNoteAttachmentSweepReport } from "#/note/index.ts";
import { env } from "#/platform/config/env.ts";
import { logger } from "#/platform/observability/logger.ts";
import { scheduleEvery } from "#/worker/schedule.ts";
import type { TWorkerContext } from "#/worker/worker-context.ts";

const PRUNE_INTERVAL_MS = 86_400_000;
const SWEEP_INTERVAL_MS = 900_000;
const SWEEP_BATCH = 200;

const SCHEDULE = {
	ACTIVITY_PRUNE: "activity-prune",
	ATTACHMENT_SWEEP: "attachment-sweep",
} as const;

const pruneReport = (removed: number): void => {
	logger.info(
		{ removed, retentionDays: env.ACTIVITY_RETENTION_DAYS },
		"activity prune finished",
	);
};

const sweepReport = (report: TNoteAttachmentSweepReport): void => {
	A.forEach(report.failed, (failure): void => {
		logger.warn(
			{ err: failure.cause, storageKey: failure.storageKey },
			"attachment sweep deferred a key",
		);
	});
	logger.info(
		{ removed: report.removed, deferred: report.failed.length },
		"attachment sweep finished",
	);
};

export const maintenanceJobsStart = async (
	context: TWorkerContext,
): Promise<void> => {
	scheduleEvery(context, SCHEDULE.ACTIVITY_PRUNE, PRUNE_INTERVAL_MS, () =>
		activityModule
			.prune(env.ACTIVITY_RETENTION_DAYS)
			.pipe(Effect.tap((removed) => Effect.sync(() => pruneReport(removed)))),
	);

	scheduleEvery(context, SCHEDULE.ATTACHMENT_SWEEP, SWEEP_INTERVAL_MS, () =>
		noteModule
			.attachmentSweep(SWEEP_BATCH)
			.pipe(Effect.tap((report) => Effect.sync(() => sweepReport(report)))),
	);
};
