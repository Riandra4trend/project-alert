import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import {
	RUN_ERROR_KIND,
	RUN_STATUS,
	RUN_TRIGGER,
	type TRunErrorKind,
	type TRunStatus,
	type TRunTrigger,
} from "@app/schemas";
import { match } from "ts-pattern";

export const runStatusLabel = (status: TRunStatus): string =>
	match(status)
		.with(RUN_STATUS.QUEUED, () => M.RUN_STATUS_QUEUED)
		.with(RUN_STATUS.RUNNING, () => M.RUN_STATUS_RUNNING)
		.with(RUN_STATUS.SUCCEEDED, () => M.RUN_STATUS_SUCCEEDED)
		.with(RUN_STATUS.PARTIAL, () => M.RUN_STATUS_PARTIAL)
		.with(RUN_STATUS.FAILED, () => M.RUN_STATUS_FAILED)
		.with(RUN_STATUS.BLOCKED, () => M.RUN_STATUS_BLOCKED)
		.with(RUN_STATUS.SKIPPED, () => M.RUN_STATUS_SKIPPED)
		.exhaustive();

export const runTriggerLabel = (trigger: TRunTrigger): string =>
	match(trigger)
		.with(RUN_TRIGGER.SCHEDULE, () => M.RUN_TRIGGER_SCHEDULE)
		.with(RUN_TRIGGER.MANUAL, () => M.RUN_TRIGGER_MANUAL)
		.exhaustive();

export const runErrorKindLabel = (kind: TRunErrorKind): string =>
	match(kind)
		.with(RUN_ERROR_KIND.NETWORK, () => M.RUN_ERROR_NETWORK)
		.with(RUN_ERROR_KIND.TIMEOUT, () => M.RUN_ERROR_TIMEOUT)
		.with(RUN_ERROR_KIND.HTTP, () => M.RUN_ERROR_HTTP)
		.with(RUN_ERROR_KIND.BLOCKED, () => M.RUN_ERROR_BLOCKED)
		.with(RUN_ERROR_KIND.ROBOTS, () => M.RUN_ERROR_ROBOTS)
		.with(RUN_ERROR_KIND.PARSE, () => M.RUN_ERROR_PARSE)
		.with(RUN_ERROR_KIND.CONFIG, () => M.RUN_ERROR_CONFIG)
		.with(RUN_ERROR_KIND.INTERNAL, () => M.RUN_ERROR_INTERNAL)
		.exhaustive();
