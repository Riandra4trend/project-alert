import { webPathOf } from "@app/contract";
import { OPPORTUNITY_UI_MESSAGE } from "@app/messages";
import { expect, type Locator, type Page, test } from "@playwright/test";
import { SEED_CREDENTIALS } from "../../support/credentials.ts";
import {
	FIXTURE_SOURCE,
	jobFixturesDelete,
	jobFixturesInsert,
	type TJobFixture,
} from "../../support/opportunities.ts";
import { signIn } from "../../support/sign-in.ts";

const DETAIL = OPPORTUNITY_UI_MESSAGE.DETAIL;
const COLLECTED_DAYS_AGO_HOURS = 72;
const JUST_COLLECTED_HOURS = 0;

const delayBanner = (page: Page): Locator =>
	page
		.locator("aside")
		.filter({ hasText: OPPORTUNITY_UI_MESSAGE.DELAY_UPGRADE });

const listingLink = (page: Page, fixture: TJobFixture): Locator =>
	page.getByRole("link", { name: fixture.title, exact: true });

test.describe("opportunity browsing", () => {
	let older: TJobFixture;
	let newer: TJobFixture;

	test.beforeAll(async (): Promise<void> => {
		[older, newer] = await jobFixturesInsert([
			{
				title: "E2E Platform Engineer",
				organizationName: "E2E Older Labs",
				ageHours: COLLECTED_DAYS_AGO_HOURS,
			},
			{
				title: "E2E Frontend Engineer",
				organizationName: "E2E Newer Studio",
				ageHours: JUST_COLLECTED_HOURS,
			},
		]);
	});

	test.afterAll(async (): Promise<void> => {
		await jobFixturesDelete([older, newer]);
	});

	test("a free account sees older jobs, the delay banner and the upgrade path", async ({
		page,
	}): Promise<void> => {
		await signIn(page, SEED_CREDENTIALS.member);
		await page.goto(webPathOf("/jobs"));

		await expect(
			page.getByRole("heading", {
				name: OPPORTUNITY_UI_MESSAGE.JOBS_TITLE,
				exact: true,
			}),
		).toBeVisible();
		await expect(listingLink(page, older)).toBeVisible();
		await expect(listingLink(page, newer)).toHaveCount(0);

		const banner = delayBanner(page);
		await expect(banner).toContainText(OPPORTUNITY_UI_MESSAGE.DELAY_NEWER_ONE);
		await banner
			.getByRole("link", { name: OPPORTUNITY_UI_MESSAGE.UPGRADE, exact: true })
			.click();

		await expect(page).toHaveURL(/\/billing$/);
	});

	test("a free account cannot open a job inside the delay window", async ({
		page,
	}): Promise<void> => {
		await signIn(page, SEED_CREDENTIALS.member);
		await page.goto(webPathOf(`/opportunities/${newer.id}`));

		await expect(page.getByText(DETAIL.LOCKED_TITLE)).toBeVisible();
		await expect(page.getByText(newer.title)).toHaveCount(0);
	});

	test("a Pro subscriber sees every job without a delay banner", async ({
		page,
	}): Promise<void> => {
		await signIn(page, SEED_CREDENTIALS.viewer);
		await page.goto(webPathOf("/jobs"));

		await expect(listingLink(page, older)).toBeVisible();
		await expect(listingLink(page, newer)).toBeVisible();
		await expect(delayBanner(page)).toHaveCount(0);
	});

	test("the detail page keeps source attribution and the original listing link", async ({
		page,
	}): Promise<void> => {
		await signIn(page, SEED_CREDENTIALS.member);
		await page.goto(webPathOf("/jobs"));
		await listingLink(page, older).click();

		await expect(page).toHaveURL(new RegExp(`/opportunities/${older.id}$`));
		await expect(
			page.getByRole("heading", { name: older.title, exact: true }),
		).toBeVisible();
		await expect(
			page.getByText(
				`${older.organizationName} ${OPPORTUNITY_UI_MESSAGE.VIA} ${FIXTURE_SOURCE.NAME}`,
			),
		).toBeVisible();
		await expect(
			page.getByText(`${DETAIL.ATTRIBUTION}: ${FIXTURE_SOURCE.ATTRIBUTION}`),
		).toBeVisible();

		const original = page.getByRole("link", { name: DETAIL.VIEW_ORIGINAL });
		await expect(original).toHaveAttribute("href", older.canonicalUrl);
		await expect(original).toHaveAttribute("target", "_blank");
	});
});

test("a free account sees the empty state when no projects were collected", async ({
	page,
}): Promise<void> => {
	await signIn(page, SEED_CREDENTIALS.member);
	await page.goto(webPathOf("/projects"));

	await expect(
		page.getByRole("heading", {
			name: OPPORTUNITY_UI_MESSAGE.EMPTY_TITLE,
			exact: true,
		}),
	).toBeVisible();
	await expect(page.getByText(OPPORTUNITY_UI_MESSAGE.EMPTY_NONE)).toBeVisible();
	await expect(delayBanner(page)).toHaveCount(0);
});
