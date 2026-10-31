import { webPathOf } from "@app/contract";
import {
	ERROR_MESSAGE,
	NAV_MESSAGE,
	OPERATIONS_UI_MESSAGE,
} from "@app/messages";
import { expect, test } from "@playwright/test";
import { SEED_CREDENTIALS } from "../../support/credentials.ts";
import {
	expectNavGroupsHidden,
	expectNavGroupsVisible,
	expectNavHidden,
	expectNavVisible,
	OPERATIONS_NAV_LABELS,
} from "../../support/nav.ts";
import { signIn } from "../../support/sign-in.ts";

const OVERVIEW_TILES: readonly string[] = [
	OPERATIONS_UI_MESSAGE.TILE_SOURCES,
	OPERATIONS_UI_MESSAGE.TILE_OPPORTUNITIES,
	OPERATIONS_UI_MESSAGE.TILE_DELIVERY,
	OPERATIONS_UI_MESSAGE.TILE_SUBSCRIPTIONS,
];

const SEEDED_SOURCE_NAMES: readonly string[] = [
	"Arbeitnow",
	"Remote OK",
	"We Work Remotely",
	"Himalayas",
	"Jobicy",
	"Hacker News: Who is hiring?",
	"Hacker News: Freelancer? Seeking freelancer?",
	"Freelancer",
];

test("an admin sees the Operations navigation, the overview tiles and the seeded sources", async ({
	page,
}): Promise<void> => {
	await signIn(page, SEED_CREDENTIALS.admin);

	await expectNavGroupsVisible(page, [NAV_MESSAGE.GROUP_OPERATIONS]);
	await expectNavVisible(page, OPERATIONS_NAV_LABELS);

	await page.goto(webPathOf("/operations"));
	await expect(
		page.getByRole("heading", {
			name: OPERATIONS_UI_MESSAGE.TITLE,
			exact: true,
		}),
	).toBeVisible();
	const tileTitles = page.locator('[data-slot="card-title"]');
	await Promise.all(
		OVERVIEW_TILES.map((tile) =>
			expect(
				tileTitles.getByRole("link", { name: tile, exact: true }),
			).toBeVisible(),
		),
	);

	await page.goto(webPathOf("/operations/sources"));
	const table = page.getByRole("table");
	await Promise.all(
		SEEDED_SOURCE_NAMES.map((name) =>
			expect(table.getByText(name, { exact: true })).toBeVisible(),
		),
	);
});

test("a member sees no Operations navigation and is refused the overview", async ({
	page,
}): Promise<void> => {
	await signIn(page, SEED_CREDENTIALS.member);

	await expectNavGroupsHidden(page, [NAV_MESSAGE.GROUP_OPERATIONS]);
	await expectNavHidden(page, OPERATIONS_NAV_LABELS);

	await page.goto(webPathOf("/operations"));
	await expect(
		page.getByRole("heading", { name: ERROR_MESSAGE.FORBIDDEN_TITLE }),
	).toBeVisible();
});
