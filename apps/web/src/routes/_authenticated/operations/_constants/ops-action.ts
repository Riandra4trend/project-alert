import type { TPermission } from "@app/permissions";
import type { LucideIcon } from "lucide-react";

export const OPS_ACTION = {
	RUN: "run",
	DETAILS: "details",
	HIDE: "hide",
	UNHIDE: "unhide",
	MARK_CLOSED: "mark_closed",
	MARK_ACTIVE: "mark_active",
	UNLINK_DUPLICATE: "unlink_duplicate",
	VIEW_PUBLIC: "view_public",
	RETRY: "retry",
} as const;

export type TOpsActionId = (typeof OPS_ACTION)[keyof typeof OPS_ACTION];

export type TOpsAction = {
	id: TOpsActionId;
	label: string;
	icon: LucideIcon;
	permissions: readonly TPermission[];
	available?: boolean;
	disabled?: boolean;
	destructive?: boolean;
	onSelect: () => void;
};
