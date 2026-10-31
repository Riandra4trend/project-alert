import { NAV_MESSAGE } from "@app/messages";
import { PERMISSION } from "@app/permissions";
import {
	CreditCard,
	Database,
	Gauge,
	History,
	MailCheck,
	ShieldCheck,
} from "lucide-react";
import type { TNavItem } from "#/routes/_authenticated/_constants/nav-types.ts";

export const OPERATIONS_ITEMS: readonly TNavItem[] = [
	{
		to: "/operations",
		label: NAV_MESSAGE.OPERATIONS,
		permissions: [PERMISSION.SOURCE_READ],
		icon: Gauge,
	},
	{
		to: "/operations/sources",
		label: NAV_MESSAGE.SOURCES,
		permissions: [PERMISSION.SOURCE_READ],
		icon: Database,
	},
	{
		to: "/operations/runs",
		label: NAV_MESSAGE.RUNS,
		permissions: [PERMISSION.SOURCE_READ],
		icon: History,
	},
	{
		to: "/operations/review",
		label: NAV_MESSAGE.OPPORTUNITY_REVIEW,
		permissions: [PERMISSION.OPPORTUNITY_REVIEW],
		icon: ShieldCheck,
	},
	{
		to: "/operations/deliveries",
		label: NAV_MESSAGE.DELIVERIES,
		permissions: [PERMISSION.NOTIFICATION_READ],
		icon: MailCheck,
	},
	{
		to: "/operations/plans",
		label: NAV_MESSAGE.PLANS,
		permissions: [PERMISSION.PLAN_UPDATE],
		icon: CreditCard,
	},
];
