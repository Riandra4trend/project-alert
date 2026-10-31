import { webPathOf } from "@app/contract";
import { NOTE_MESSAGE } from "@app/messages";
import { expect, test } from "@playwright/test";
import { SEED_CREDENTIALS } from "../../support/credentials.ts";
import { expectNavHidden, NAV_LABEL } from "../../support/nav.ts";
import { signIn } from "../../support/sign-in.ts";

test("keeps Notes out of the sidebar but reachable by address", async ({
	page,
}): Promise<void> => {
	await signIn(page, SEED_CREDENTIALS.viewer);

	await expectNavHidden(page, [NAV_LABEL.NOTES]);

	await page.goto(webPathOf("/notes"));
	await expect(
		page.getByRole("heading", { name: NOTE_MESSAGE.TITLE, exact: true }),
	).toBeVisible();
});
