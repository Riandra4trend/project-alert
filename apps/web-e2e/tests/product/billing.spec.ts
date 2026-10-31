import { webPathOf } from "@app/contract";
import { BILLING_UI_MESSAGE, SUBSCRIPTION_MESSAGE } from "@app/messages";
import { expect, test } from "@playwright/test";
import { SEED_CREDENTIALS } from "../../support/credentials.ts";
import { signIn } from "../../support/sign-in.ts";

const PAID_PLAN_NAMES: readonly string[] = [
	SUBSCRIPTION_MESSAGE.PLAN_PRO_NAME,
	SUBSCRIPTION_MESSAGE.PLAN_PRO_ANNUAL_NAME,
];

const actionLabel = (action: string, planName: string): string =>
	`${action}${BILLING_UI_MESSAGE.ACTION_SEPARATOR}${planName}`;

test("a free member is offered the trial and the plan comparison", async ({
	page,
}): Promise<void> => {
	await signIn(page, SEED_CREDENTIALS.member);
	await page.goto(webPathOf("/billing"));

	await expect(
		page.getByRole("heading", { name: BILLING_UI_MESSAGE.TITLE, exact: true }),
	).toBeVisible();

	const comparison = page.getByRole("region", {
		name: BILLING_UI_MESSAGE.COMPARE_PLANS,
	});
	await expect(
		comparison.getByRole("heading", {
			name: SUBSCRIPTION_MESSAGE.PLAN_FREE_NAME,
			exact: true,
		}),
	).toBeVisible();
	await expect(
		comparison.getByText(BILLING_UI_MESSAGE.CURRENT_PLAN_MARK),
	).toBeVisible();
	await Promise.all(
		PAID_PLAN_NAMES.map(async (planName): Promise<void> => {
			await expect(
				comparison.getByRole("heading", { name: planName, exact: true }),
			).toBeVisible();
			await expect(
				comparison.getByRole("button", {
					name: actionLabel(BILLING_UI_MESSAGE.START_TRIAL, planName),
					exact: true,
				}),
			).toBeVisible();
			await expect(
				comparison.getByRole("button", {
					name: actionLabel(BILLING_UI_MESSAGE.UPGRADE, planName),
					exact: true,
				}),
			).toBeVisible();
		}),
	);
});
