import type { TPermission, TRole } from "@app/permissions";

export const PERMISSION_LABEL = {
	"note:create": "Create notes",
	"note:read": "View notes",
	"note:update": "Edit notes",
	"note:delete": "Delete notes",
	"user:create": "Create users",
	"user:read": "View users",
	"user:update": "Edit users and reset their passwords",
	"user:delete": "Delete users",
	"role:create": "Create roles",
	"role:read": "View roles and the permission catalog",
	"role:update": "Edit roles",
	"role:delete": "Delete roles",
	"activity:read": "View the activity log",
	"newsletter:read": "View newsletter subscribers",
	"newsletter:delete": "Remove newsletter subscribers",
	"source:read": "View sources, collection runs and source health",
	"source:update": "Enable, disable and configure sources",
	"source:run": "Start a manual collection run",
	"opportunity:review": "Review collected opportunities and data quality",
	"opportunity:moderate": "Hide, close or unlink collected opportunities",
	"notification:read": "View alert deliveries and failures",
	"notification:retry": "Retry failed alert deliveries",
	"subscription:read": "View subscription and billing statistics",
	"plan:update": "Edit plans, prices and entitlements",
	"entity:read": "View collected businesses, documents and collection queries",
	"entity:moderate": "Hide or unhide collected businesses and documents",
} as const satisfies Record<TPermission, string>;

export const ROLE_LABEL = {
	superadmin: "Superadmin",
	admin: "Admin",
	member: "Member",
	viewer: "Viewer",
} as const satisfies Record<TRole, string>;

export const ROLE_DESCRIPTION = {
	superadmin: "Full access, including ownership bypass.",
	admin: "Full access, including user and role management.",
	member: "Can view, create and edit content.",
	viewer: "Read-only access.",
} as const satisfies Record<TRole, string>;

const isLabelledRole = (role: string): role is TRole =>
	Object.hasOwn(ROLE_LABEL, role);

export const roleLabel = (role: string): string =>
	isLabelledRole(role) ? ROLE_LABEL[role] : role;
