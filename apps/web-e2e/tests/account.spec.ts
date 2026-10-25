import { webPathOf } from "@app/contract";
import { AUTH_MESSAGE } from "@app/messages";
import { expect, type Page, test } from "@playwright/test";
import { ROLE_KEY, ROLE_LABEL } from "../support/access.ts";
import { SEED_CREDENTIALS } from "../support/credentials.ts";
import { signIn, signInExpectingRejection } from "../support/sign-in.ts";
import { signOut } from "../support/sign-out.ts";
import { confirmAction } from "../support/confirm.ts";

const NEW_PASSWORD = "Member-new-password-456";
const PASSWORD_HASH_TIMEOUT_MS = 20_000;

const changePassword = async (
	target: Page,
	current: string,
	next: string,
): Promise<void> => {
	await target
		.getByRole("tab", { name: AUTH_MESSAGE.ACCOUNT_TAB_SECURITY })
		.click();
	await target
		.getByLabel(AUTH_MESSAGE.FIELD_CURRENT_PASSWORD, { exact: true })
		.fill(current);
	await target
		.getByLabel(AUTH_MESSAGE.FIELD_NEW_PASSWORD, { exact: true })
		.fill(next);
	await target
		.getByLabel(AUTH_MESSAGE.FIELD_CONFIRM_PASSWORD, { exact: true })
		.fill(next);
	await target
		.getByRole("button", { name: AUTH_MESSAGE.PASSWORD_UPDATE })
		.click();
	await confirmAction(target);

	await expect(target.getByText(AUTH_MESSAGE.PASSWORD_CHANGED)).toBeVisible({
		timeout: PASSWORD_HASH_TIMEOUT_MS,
	});
};

test.describe.configure({ mode: "serial" });

test.describe("account self-service", () => {
	let page: Page;

	test.beforeAll(async ({ browser }): Promise<void> => {
		page = await browser.newPage();
		await signIn(page, SEED_CREDENTIALS.member);
	});

	test.afterAll(async (): Promise<void> => {
		await page.close();
	});

	test("shows the signed-in member's details", async (): Promise<void> => {
		await page.goto(webPathOf("/account"));
		await expect(page.getByRole("heading", { name: "Account" })).toBeVisible();

		const summary = page.getByRole("main").locator("dl");
		await expect(summary).toContainText(SEED_CREDENTIALS.member.email);
		await expect(summary).toContainText(ROLE_LABEL[ROLE_KEY.MEMBER]);
	});

	test("changes the password", async (): Promise<void> => {
		await changePassword(page, SEED_CREDENTIALS.member.password, NEW_PASSWORD);
	});

	test("rejects the old password and accepts the new one", async (): Promise<void> => {
		await signOut(page);

		await signInExpectingRejection(page, SEED_CREDENTIALS.member);
		await signIn(page, {
			email: SEED_CREDENTIALS.member.email,
			password: NEW_PASSWORD,
		});
	});

	test("changes the password back so later specs keep the seed login", async (): Promise<void> => {
		await page.goto(webPathOf("/account"));
		await changePassword(page, NEW_PASSWORD, SEED_CREDENTIALS.member.password);
	});
});
