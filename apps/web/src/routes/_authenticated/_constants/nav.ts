import { NAV_MESSAGE } from "@app/messages";
import { A } from "@mobily/ts-belt";
import { PERMISSION } from "@app/permissions";
import {
	Activity,
	KeyRound,
	LayoutDashboard,
	Mail,
	Shield,
	Users,
} from "lucide-react";
import { OPERATIONS_ITEMS } from "#/routes/_authenticated/_constants/nav-operations.ts";
import {
	DISCOVER_ITEMS,
	WORKSPACE_ITEMS,
} from "#/routes/_authenticated/_constants/nav-product.ts";
import type {
	TNavGroup,
	TNavItem,
} from "#/routes/_authenticated/_constants/nav-types.ts";

export type {
	TNavGroup,
	TNavItem,
} from "#/routes/_authenticated/_constants/nav-types.ts";

export const NAV_ACTIVE_LAYOUT_ID = "nav-active-indicator";
export const NAV_HOVER_LAYOUT_ID = "nav-hover-indicator";

export const ROUTER_STATUS = {
	PENDING: "pending",
	IDLE: "idle",
} as const;

const DASHBOARD_ITEM: TNavItem = {
	to: "/dashboard",
	label: NAV_MESSAGE.DASHBOARD,
	permissions: [],
	icon: LayoutDashboard,
};

const ADMINISTRATION_ITEMS: readonly TNavItem[] = [
	{
		to: "/users",
		label: NAV_MESSAGE.USERS,
		permissions: [PERMISSION.USER_READ, PERMISSION.ROLE_READ],
		icon: Users,
	},
	{
		to: "/roles",
		label: NAV_MESSAGE.ROLES,
		permissions: [PERMISSION.ROLE_READ],
		icon: Shield,
	},
	{
		to: "/permissions",
		label: NAV_MESSAGE.PERMISSIONS,
		permissions: [PERMISSION.ROLE_READ],
		icon: KeyRound,
	},
	{
		to: "/activity",
		label: NAV_MESSAGE.ACTIVITY,
		permissions: [PERMISSION.ACTIVITY_READ],
		icon: Activity,
	},
	{
		to: "/subscribers",
		label: NAV_MESSAGE.SUBSCRIBERS,
		permissions: [PERMISSION.NEWSLETTER_READ],
		icon: Mail,
	},
];

export const NAV_GROUPS: readonly TNavGroup[] = [
	{
		label: NAV_MESSAGE.GROUP_DISCOVER,
		items: [DASHBOARD_ITEM, ...DISCOVER_ITEMS],
	},
	{ label: NAV_MESSAGE.GROUP_WORKSPACE, items: WORKSPACE_ITEMS },
	{ label: NAV_MESSAGE.GROUP_OPERATIONS, items: OPERATIONS_ITEMS },
	{ label: NAV_MESSAGE.GROUP_ADMINISTRATION, items: ADMINISTRATION_ITEMS },
];

export const NAV_ITEMS: readonly TNavItem[] = A.flat(
	A.map(NAV_GROUPS, (group): readonly TNavItem[] => group.items),
);
