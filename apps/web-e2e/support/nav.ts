import { NAV_MESSAGE } from "@app/messages";
import { expect, type Locator, type Page } from "@playwright/test";

export const NAV_LABEL = NAV_MESSAGE;

export const ADMIN_NAV_LABELS: readonly string[] = [
	NAV_LABEL.USERS,
	NAV_LABEL.ROLES,
	NAV_LABEL.PERMISSIONS,
	NAV_LABEL.ACTIVITY,
];

export const DISCOVER_NAV_LABELS: readonly string[] = [
	NAV_LABEL.DASHBOARD,
	NAV_LABEL.OPPORTUNITIES,
	NAV_LABEL.JOBS,
	NAV_LABEL.PROJECTS,
];

export const WORKSPACE_NAV_LABELS: readonly string[] = [
	NAV_LABEL.SAVED,
	NAV_LABEL.ALERTS,
	NAV_LABEL.PROFILE,
	NAV_LABEL.BILLING,
];

export const OPERATIONS_NAV_LABELS: readonly string[] = [
	NAV_LABEL.OPERATIONS,
	NAV_LABEL.SOURCES,
	NAV_LABEL.RUNS,
	NAV_LABEL.OPPORTUNITY_REVIEW,
	NAV_LABEL.DELIVERIES,
	NAV_LABEL.PLANS,
];

const navGroupLabel = (page: Page, label: string): Locator =>
	page
		.locator('[data-sidebar="group-label"]')
		.filter({ hasText: new RegExp(`^${label}$`) });

export const expectNavGroupsVisible = async (
	page: Page,
	labels: readonly string[],
): Promise<void> => {
	await Promise.all(
		labels.map((label) => expect(navGroupLabel(page, label)).toBeVisible()),
	);
};

export const expectNavGroupsHidden = async (
	page: Page,
	labels: readonly string[],
): Promise<void> => {
	await Promise.all(
		labels.map((label) => expect(navGroupLabel(page, label)).toHaveCount(0)),
	);
};

const navLink = (page: Page, label: string): Locator =>
	page
		.locator('[data-sidebar="content"]')
		.getByRole("link", { name: label, exact: true });

export const expectNavVisible = async (
	page: Page,
	labels: readonly string[],
): Promise<void> => {
	await Promise.all(
		labels.map((label) => expect(navLink(page, label)).toBeVisible()),
	);
};

export const expectNavHidden = async (
	page: Page,
	labels: readonly string[],
): Promise<void> => {
	await Promise.all(
		labels.map((label) => expect(navLink(page, label)).toHaveCount(0)),
	);
};
