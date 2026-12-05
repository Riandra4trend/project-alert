import { A, D } from "@mobily/ts-belt";

export const PERMISSION = {
	NOTE_CREATE: "note:create",
	NOTE_READ: "note:read",
	NOTE_UPDATE: "note:update",
	NOTE_DELETE: "note:delete",
	USER_CREATE: "user:create",
	USER_READ: "user:read",
	USER_UPDATE: "user:update",
	USER_DELETE: "user:delete",
	ROLE_CREATE: "role:create",
	ROLE_READ: "role:read",
	ROLE_UPDATE: "role:update",
	ROLE_DELETE: "role:delete",
	ACTIVITY_READ: "activity:read",
	NEWSLETTER_READ: "newsletter:read",
	NEWSLETTER_DELETE: "newsletter:delete",
	SOURCE_READ: "source:read",
	SOURCE_UPDATE: "source:update",
	SOURCE_RUN: "source:run",
	OPPORTUNITY_REVIEW: "opportunity:review",
	OPPORTUNITY_MODERATE: "opportunity:moderate",
	NOTIFICATION_READ: "notification:read",
	NOTIFICATION_RETRY: "notification:retry",
	SUBSCRIPTION_READ: "subscription:read",
	PLAN_UPDATE: "plan:update",
	ENTITY_READ: "entity:read",
	ENTITY_MODERATE: "entity:moderate",
} as const;

export type TPermission = (typeof PERMISSION)[keyof typeof PERMISSION];

export const ALL_PERMISSIONS: readonly TPermission[] = D.values(PERMISSION);

export const isPermission = (value: string): value is TPermission =>
	A.some(ALL_PERMISSIONS, (permission) => permission === value);
