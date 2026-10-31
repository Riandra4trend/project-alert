import {
	ALERT_FREQUENCY_LABEL,
	DASHBOARD_MESSAGE,
	NAV_MESSAGE,
	SUBSCRIPTION_MESSAGE,
} from "@app/messages";
import { ALERT_FREQUENCY } from "@app/schemas";
import { expect, type Locator, type Page, test } from "@playwright/test";
import { SEED_CREDENTIALS } from "../../support/credentials.ts";
import {
	DISCOVER_NAV_LABELS,
	expectNavGroupsHidden,
	expectNavGroupsVisible,
	expectNavVisible,
	WORKSPACE_NAV_LABELS,
} from "../../support/nav.ts";
import { signIn } from "../../support/sign-in.ts";

const PERCENT_PATTERN = /^\d{1,3}%$/;

const dashboardCard = (page: Page, title: string): Locator =>
	page.locator('[data-slot="card"]').filter({
		has: page.getByRole("heading", { name: title, exact: true }),
	});

test("a Pro subscriber sees the dashboard cards and the product navigation", async ({
	page,
}): Promise<void> => {
	await signIn(page, SEED_CREDENTIALS.viewer);

	await expect(
		page.getByRole("heading", { name: DASHBOARD_MESSAGE.TITLE, exact: true }),
	).toBeVisible();

	const subscription = dashboardCard(page, DASHBOARD_MESSAGE.SUBSCRIPTION);
	await expect(
		subscription.getByText(SUBSCRIPTION_MESSAGE.PLAN_PRO_NAME, { exact: true }),
	).toBeVisible();
	await expect(
		subscription.getByRole("link", { name: DASHBOARD_MESSAGE.MANAGE_PLAN }),
	).toBeVisible();

	const profile = dashboardCard(page, DASHBOARD_MESSAGE.PROFILE);
	await expect(
		profile.getByRole("progressbar", { name: DASHBOARD_MESSAGE.PROFILE }),
	).toBeVisible();
	await expect(profile.getByText(PERCENT_PATTERN)).toBeVisible();

	const notifications = dashboardCard(page, DASHBOARD_MESSAGE.NOTIFICATIONS);
	await expect(notifications).toContainText(DASHBOARD_MESSAGE.EMAIL);
	await expect(notifications).toContainText(
		ALERT_FREQUENCY_LABEL[ALERT_FREQUENCY.INSTANT],
	);
	await expect(
		notifications.getByRole("link", { name: DASHBOARD_MESSAGE.MANAGE_ALERTS }),
	).toBeVisible();

	await expect(
		page.getByRole("heading", {
			name: DASHBOARD_MESSAGE.OPERATIONS,
			exact: true,
		}),
	).toHaveCount(0);

	await expectNavGroupsVisible(page, [
		NAV_MESSAGE.GROUP_DISCOVER,
		NAV_MESSAGE.GROUP_WORKSPACE,
	]);
	await expectNavVisible(page, [
		...DISCOVER_NAV_LABELS,
		...WORKSPACE_NAV_LABELS,
	]);
	await expectNavGroupsHidden(page, [NAV_MESSAGE.GROUP_OPERATIONS]);
});
