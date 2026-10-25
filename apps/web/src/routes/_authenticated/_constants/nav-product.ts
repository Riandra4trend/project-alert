import { NAV_MESSAGE } from "@app/messages";
import {
	Bell,
	Bookmark,
	Briefcase,
	CreditCard,
	Laptop,
	Search,
	UserRound,
} from "lucide-react";
import type { TNavItem } from "#/routes/_authenticated/_constants/nav-types.ts";

export const DISCOVER_ITEMS: readonly TNavItem[] = [
	{
		to: "/opportunities",
		label: NAV_MESSAGE.OPPORTUNITIES,
		permissions: [],
		icon: Search,
	},
	{
		to: "/jobs",
		label: NAV_MESSAGE.JOBS,
		permissions: [],
		icon: Briefcase,
	},
	{
		to: "/projects",
		label: NAV_MESSAGE.PROJECTS,
		permissions: [],
		icon: Laptop,
	},
];

export const WORKSPACE_ITEMS: readonly TNavItem[] = [
	{
		to: "/saved",
		label: NAV_MESSAGE.SAVED,
		permissions: [],
		icon: Bookmark,
	},
	{
		to: "/alerts",
		label: NAV_MESSAGE.ALERTS,
		permissions: [],
		icon: Bell,
	},
	{
		to: "/profile",
		label: NAV_MESSAGE.PROFILE,
		permissions: [],
		icon: UserRound,
	},
	{
		to: "/billing",
		label: NAV_MESSAGE.BILLING,
		permissions: [],
		icon: CreditCard,
	},
];
