import {
	DATA_QUALITY,
	OPPORTUNITY_STATUS,
	OPPORTUNITY_TYPE,
	type TDataQuality,
	type TOpportunityStatus,
	type TOpportunityType,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { describe, expect, it } from "vitest";
import {
	DEMO_EXTERNAL_PREFIX,
	DEMO_MODERATION,
	DEMO_MS,
	DEMO_SEED,
	DEMO_SOURCE_HOST,
	DEMO_SOURCE_IDS,
	type TDemoModeration,
} from "#/scripts/demo/demo-constants.ts";
import { demoDraftOf, type TDemoListing } from "#/scripts/demo/demo-listing.ts";
import { demoListingsBuild } from "#/scripts/demo/demo-listings.ts";
import { presentOnly } from "#/source/domain/normalization/present.ts";

const NOW = new Date("2026-10-26T12:00:00Z");
const WEEK_MS = 7 * DEMO_MS.DAY;

const listings = demoListingsBuild(DEMO_SEED, NOW);
const drafts = presentOnly(
	A.map(listings, (listing) => demoDraftOf(listing, NOW)),
);

const ageOf = (listing: TDemoListing): number =>
	NOW.getTime() - listing.seenAt.getTime();

const typeCount = (type: TOpportunityType): number =>
	A.filter(drafts, (draft): boolean => draft.type === type).length;

const qualityCount = (quality: TDataQuality): number =>
	A.filter(drafts, (draft): boolean => draft.qualityStatus === quality).length;

const statusCount = (status: TOpportunityStatus): number =>
	A.filter(drafts, (draft): boolean => draft.status === status).length;

const moderationCount = (moderation: TDemoModeration): number =>
	A.filter(listings, (listing): boolean => listing.moderation === moderation)
		.length;

describe("demoListingsBuild", () => {
	it("builds the same dataset for the same seed and time", (): void => {
		const again = demoListingsBuild(DEMO_SEED, NOW);

		expect(A.map(again, (listing) => listing.input.listingUrl)).toEqual(
			A.map(listings, (listing) => listing.input.listingUrl),
		);
		expect(A.map(again, (listing) => listing.seenAt.getTime())).toEqual(
			A.map(listings, (listing) => listing.seenAt.getTime()),
		);
	});

	it("normalizes every listing into a draft that links to its demo source", (): void => {
		expect(drafts).toHaveLength(listings.length);
		A.forEach(drafts, (draft): void => {
			const sourceId = A.find(
				DEMO_SOURCE_IDS,
				(id): boolean => id === draft.sourceId,
			);
			expect(
				sourceId
					? draft.canonicalUrl.startsWith(DEMO_SOURCE_HOST[sourceId])
					: false,
			).toBe(true);
		});
	});

	it("covers both types, the free delay window and older listings", (): void => {
		expect(typeCount(OPPORTUNITY_TYPE.JOB)).toBeGreaterThan(0);
		expect(typeCount(OPPORTUNITY_TYPE.FREELANCE_PROJECT)).toBeGreaterThan(0);
		expect(A.some(listings, (listing) => ageOf(listing) < DEMO_MS.DAY)).toBe(
			true,
		);
		expect(A.some(listings, (listing) => ageOf(listing) > WEEK_MS)).toBe(true);
		expect(A.every(listings, (listing) => ageOf(listing) > 0)).toBe(true);
	});

	it("includes the cases the review queue needs", (): void => {
		expect(qualityCount(DATA_QUALITY.SUSPECT)).toBeGreaterThan(0);
		expect(qualityCount(DATA_QUALITY.PARTIAL)).toBeGreaterThan(0);
		expect(statusCount(OPPORTUNITY_STATUS.EXPIRED)).toBeGreaterThan(0);
		expect(moderationCount(DEMO_MODERATION.HIDE)).toBeGreaterThan(0);
		expect(moderationCount(DEMO_MODERATION.CLOSE)).toBeGreaterThan(0);
	});

	it("pairs every twin with an earlier listing of the same role on another source", (): void => {
		const twins = A.filter(listings, (listing) =>
			listing.input.sourceOpportunityId.startsWith(DEMO_EXTERNAL_PREFIX.TWIN),
		);

		expect(twins.length).toBeGreaterThan(0);
		A.forEach(twins, (twin): void => {
			const original = A.find(
				listings,
				(listing): boolean =>
					listing.input.title === twin.input.title &&
					listing.input.organizationName === twin.input.organizationName &&
					listing.input.sourceId !== twin.input.sourceId,
			);
			expect(original?.seenAt.getTime()).toBeLessThan(twin.seenAt.getTime());
		});
	});
});
