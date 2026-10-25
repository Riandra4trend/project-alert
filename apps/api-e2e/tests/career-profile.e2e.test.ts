import {
	OPPORTUNITY_TYPE,
	PROFILE_LIMIT,
	REMOTE_TYPE,
	SENIORITY,
	type TCareerProfile,
	type TCareerProfileUpdateInput,
} from "@app/schemas";
import { beforeAll, describe, expect, it } from "vitest";
import { accountCreate, type TAccount } from "../support/accounts.ts";
import { apiFetch, apiJson } from "../support/api-fetch.ts";
import { HTTP_STATUS } from "../support/http-status.ts";
import { SEED_CREDENTIALS, signIn } from "../support/sign-in.ts";

const PROFILE_PATH = "/me/career-profile";
const SEEDED_HEADLINE = "Senior full-stack engineer";

const OWN_PROFILE: TCareerProfileUpdateInput = {
	headline: "Backend engineer in e2e",
	summary: "Writes services and the tests around them.",
	skills: ["typescript", "postgresql"],
	seniority: SENIORITY.MID,
	yearsExperience: 4,
	opportunityTypes: [OPPORTUNITY_TYPE.JOB],
	matchThreshold: 60,
	requirements: {
		eligibleCountries: [],
		remoteOnly: true,
		employmentTypes: [],
		pricingModels: [],
		minAnnualSalary: null,
		salaryCurrency: null,
		minProjectBudget: null,
		minHourlyRate: null,
		budgetCurrency: null,
		excludedKeywords: [],
	},
	preferences: {
		preferredCountries: [],
		preferredRegions: [],
		remotePreference: REMOTE_TYPE.REMOTE,
		categories: [],
		industries: [],
		keywords: ["backend"],
	},
};

let adminCookie = "";
let viewerCookie = "";

const profileOf = (cookie: string): Promise<TCareerProfile> =>
	apiJson<TCareerProfile>({ path: PROFILE_PATH, cookie });

beforeAll(async (): Promise<void> => {
	adminCookie = await signIn(SEED_CREDENTIALS.admin);
	viewerCookie = await signIn(SEED_CREDENTIALS.viewer);
});

describe("career profile", () => {
	it("refuses anonymous callers", async (): Promise<void> => {
		expect((await apiFetch({ path: PROFILE_PATH, cookie: "" })).status).toBe(
			HTTP_STATUS.UNAUTHORIZED,
		);
		expect(
			(
				await apiFetch({
					path: PROFILE_PATH,
					cookie: "",
					method: "PUT",
					body: OWN_PROFILE,
				})
			).status,
		).toBe(HTTP_STATUS.UNAUTHORIZED);
	});

	it("answers defaults with exists false before anything is saved", async (): Promise<void> => {
		const account = await accountCreate(adminCookie, "profile-empty");
		const profile = await profileOf(account.cookie);

		expect(profile.exists).toBe(false);
		expect(profile.updatedAt).toBeNull();
		expect(profile.headline).toBeNull();
		expect(profile.skills).toStrictEqual([]);
		expect(profile.opportunityTypes).toStrictEqual([
			OPPORTUNITY_TYPE.JOB,
			OPPORTUNITY_TYPE.FREELANCE_PROJECT,
		]);
		expect(profile.matchThreshold).toBe(PROFILE_LIMIT.THRESHOLD_DEFAULT);
	});

	describe("ownership", () => {
		let owner: TAccount;

		beforeAll(async (): Promise<void> => {
			owner = await accountCreate(adminCookie, "profile-owner");
		});

		it("saves and returns the caller's own profile", async (): Promise<void> => {
			const response = await apiFetch({
				path: PROFILE_PATH,
				cookie: owner.cookie,
				method: "PUT",
				body: OWN_PROFILE,
			});
			expect(response.status).toBe(HTTP_STATUS.OK);

			const profile = await profileOf(owner.cookie);
			expect(profile.exists).toBe(true);
			expect(profile.updatedAt).not.toBeNull();
			expect(profile.headline).toBe(OWN_PROFILE.headline);
			expect(profile.skills).toEqual(
				expect.arrayContaining(OWN_PROFILE.skills),
			);
			expect(profile.opportunityTypes).toStrictEqual(
				OWN_PROFILE.opportunityTypes,
			);
			expect(profile.requirements.remoteOnly).toBe(true);
			expect(profile.completeness).toBeGreaterThan(0);
		});

		it("never shows one account the profile of another", async (): Promise<void> => {
			const seeded = await profileOf(viewerCookie);
			expect(seeded.exists).toBe(true);
			expect(seeded.headline).toBe(SEEDED_HEADLINE);

			expect((await profileOf(owner.cookie)).headline).toBe(
				OWN_PROFILE.headline,
			);
			const stranger = await accountCreate(adminCookie, "profile-stranger");
			expect((await profileOf(stranger.cookie)).exists).toBe(false);
		});

		it("ignores a foreign user id smuggled into the update", async (): Promise<void> => {
			const viewerId = (
				await apiJson<{ user: { id: string } }>({
					path: "/me",
					cookie: viewerCookie,
				})
			).user.id;
			const response = await apiFetch({
				path: PROFILE_PATH,
				cookie: owner.cookie,
				method: "PUT",
				body: { ...OWN_PROFILE, userId: viewerId, headline: "Overwritten" },
			});
			expect(response.status).toBe(HTTP_STATUS.OK);

			expect((await profileOf(viewerCookie)).headline).toBe(SEEDED_HEADLINE);
			expect((await profileOf(owner.cookie)).headline).toBe("Overwritten");
		});
	});

	it("rejects an update that breaks the schema", async (): Promise<void> => {
		const account = await accountCreate(adminCookie, "profile-invalid");
		const response = await apiFetch({
			path: PROFILE_PATH,
			cookie: account.cookie,
			method: "PUT",
			body: { ...OWN_PROFILE, opportunityTypes: [] },
		});

		expect(response.status).toBe(HTTP_STATUS.BAD_REQUEST);
		expect((await profileOf(account.cookie)).exists).toBe(false);
	});
});
