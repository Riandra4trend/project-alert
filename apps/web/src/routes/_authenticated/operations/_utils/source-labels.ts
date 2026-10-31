import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import {
	ACCESS_METHOD,
	SOURCE_CATEGORY,
	SOURCE_HEALTH,
	SOURCE_STATUS,
	type TAccessMethod,
	type TSource,
	type TSourceCategory,
	type TSourceHealth,
	type TSourceStatus,
} from "@app/schemas";
import { match } from "ts-pattern";

export const sourceStatusLabel = (status: TSourceStatus): string =>
	match(status)
		.with(SOURCE_STATUS.ACTIVE, () => M.SOURCE_STATUS_ACTIVE)
		.with(SOURCE_STATUS.PAUSED, () => M.SOURCE_STATUS_PAUSED)
		.with(SOURCE_STATUS.DISABLED, () => M.SOURCE_STATUS_DISABLED)
		.with(SOURCE_STATUS.BLOCKED, () => M.SOURCE_STATUS_BLOCKED)
		.exhaustive();

export const sourceHealthLabel = (health: TSourceHealth): string =>
	match(health)
		.with(SOURCE_HEALTH.HEALTHY, () => M.SOURCE_HEALTH_HEALTHY)
		.with(SOURCE_HEALTH.DEGRADED, () => M.SOURCE_HEALTH_DEGRADED)
		.with(SOURCE_HEALTH.FAILING, () => M.SOURCE_HEALTH_FAILING)
		.with(SOURCE_HEALTH.IDLE, () => M.SOURCE_HEALTH_IDLE)
		.exhaustive();

export const sourceCategoryLabel = (category: TSourceCategory): string =>
	match(category)
		.with(SOURCE_CATEGORY.JOB_PORTAL, () => M.CATEGORY_JOB_PORTAL)
		.with(
			SOURCE_CATEGORY.FREELANCE_MARKETPLACE,
			() => M.CATEGORY_FREELANCE_MARKETPLACE,
		)
		.with(SOURCE_CATEGORY.SPECIALIST_BOARD, () => M.CATEGORY_SPECIALIST_BOARD)
		.with(SOURCE_CATEGORY.COMPANY_CAREERS, () => M.CATEGORY_COMPANY_CAREERS)
		.with(SOURCE_CATEGORY.OTHER, () => M.CATEGORY_OTHER)
		.exhaustive();

export const accessMethodLabel = (method: TAccessMethod): string =>
	match(method)
		.with(ACCESS_METHOD.API, () => M.ACCESS_API)
		.with(ACCESS_METHOD.RSS, () => M.ACCESS_RSS)
		.with(ACCESS_METHOD.HTML, () => M.ACCESS_HTML)
		.with(ACCESS_METHOD.MANUAL, () => M.ACCESS_MANUAL)
		.exhaustive();

export const credentialLabel = (
	source: Pick<TSource, "credentialsRequired" | "credentialsConfigured">,
): string =>
	match(source)
		.with({ credentialsRequired: false }, () => M.CREDENTIALS_NOT_REQUIRED)
		.with({ credentialsConfigured: true }, () => M.CREDENTIALS_CONFIGURED)
		.otherwise(() => M.CREDENTIALS_MISSING);
