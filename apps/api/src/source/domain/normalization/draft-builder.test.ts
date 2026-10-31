import {
	COMPENSATION_PERIOD,
	DATA_QUALITY,
	ELIGIBILITY_SCOPE,
	EMPLOYMENT_TYPE,
	OPPORTUNITY_STATUS,
	OPPORTUNITY_TYPE,
	PRICING_MODEL,
	QUALITY_ISSUE,
	REMOTE_TYPE,
	SENIORITY,
	VISA_SPONSORSHIP,
} from "@app/schemas";
import { describe, expect, it } from "vitest";
import { parseCompensationText } from "#/source/domain/normalization/compensation-text.ts";
import { buildDraft } from "#/source/domain/normalization/draft-builder.ts";
import {
	DESCRIPTION_FORMAT,
	DRAFT_INPUT_DEFAULTS,
	type TDraftInput,
} from "#/source/domain/normalization/draft-input.ts";
import { parseEligibility } from "#/source/domain/normalization/location.ts";

const NOW = new Date("2026-10-25T06:00:00Z");

const input: TDraftInput = {
	...DRAFT_INPUT_DEFAULTS,
	type: OPPORTUNITY_TYPE.JOB,
	sourceId: "source-a",
	sourceOpportunityId: "job-1",
	listingUrl: "https://Example.com/jobs/1?utm_source=feed#top",
	applyUrl: "https://example.com/apply/1?utm_source=feed",
	title: "  Senior Rust Engineer ",
	description: "<p>Build with Rust and Kubernetes.</p>",
	descriptionFormat: DESCRIPTION_FORMAT.HTML,
	organizationName: "Acme &amp; Co",
	publishedAt: "2026-10-24T10:00:00Z",
	deadline: "Mon, 23 Nov 2026 07:31:04 +0000",
	locationText: "Berlin, Germany",
	eligibility: parseEligibility("EMEA Only"),
	remoteType: REMOTE_TYPE.REMOTE,
	tags: ["Go", "noise tag"],
	employmentLabels: ["Full Time"],
	compensation: parseCompensationText("EUR 50,000-70,000 per year"),
	sourceMetadata: { raw: true },
};

describe("buildDraft", () => {
	it("fills every draft field explicitly", (): void => {
		expect(buildDraft(input, NOW)).toEqual({
			type: OPPORTUNITY_TYPE.JOB,
			sourceId: "source-a",
			sourceOpportunityId: "job-1",
			canonicalUrl: "https://example.com/jobs/1",
			applyUrl: "https://example.com/apply/1?utm_source=feed",
			title: "Senior Rust Engineer",
			descriptionRaw: "<p>Build with Rust and Kubernetes.</p>",
			descriptionText: "Build with Rust and Kubernetes.",
			organizationName: "Acme & Co",
			publishedAt: new Date("2026-10-24T10:00:00Z"),
			locationText: "Berlin, Germany",
			countries: ["DE"],
			eligibilityScope: ELIGIBILITY_SCOPE.RESTRICTED,
			eligibleCountries: [],
			eligibleRegions: ["emea"],
			eligibilityText: "EMEA Only",
			remoteType: REMOTE_TYPE.REMOTE,
			skills: ["go", "kubernetes", "rust"],
			tags: ["Go", "noise tag"],
			category: "software_development",
			industry: null,
			seniority: SENIORITY.SENIOR,
			compensation: {
				min: 50000,
				max: 70000,
				currency: "EUR",
				period: COMPENSATION_PERIOD.YEAR,
				text: "EUR 50,000-70,000 per year",
			},
			applicationDeadline: new Date("2026-11-23T07:31:04Z"),
			status: OPPORTUNITY_STATUS.ACTIVE,
			qualityStatus: DATA_QUALITY.COMPLETE,
			qualityIssues: [],
			sourceMetadata: { raw: true },
			job: {
				employmentType: EMPLOYMENT_TYPE.FULL_TIME,
				salaryAnnualMin: 50000,
				salaryAnnualMax: 70000,
				visaSponsorship: VISA_SPONSORSHIP.UNKNOWN,
				qualifications: null,
				workAuthorization: null,
			},
			project: null,
		});
	});

	it("rejects records without a web URL, title or id", (): void => {
		expect(
			buildDraft({ ...input, listingUrl: "mailto:a@b.c" }, NOW),
		).toBeNull();
		expect(buildDraft({ ...input, title: "<b> </b>" }, NOW)).toBeNull();
		expect(buildDraft({ ...input, sourceOpportunityId: " " }, NOW)).toBeNull();
	});

	it("records quality issues for missing and suspicious data", (): void => {
		const draft = buildDraft(
			{
				...input,
				description: "",
				organizationName: null,
				publishedAt: "2027-01-01T00:00:00Z",
				applyUrl: "javascript:alert(1)",
				locationText: "Hamburg",
				eligibility: parseEligibility(null),
				deadline: "2026-10-01T00:00:00Z",
				compensation: parseCompensationText("Competitive"),
			},
			NOW,
		);
		expect(draft?.qualityIssues).toEqual([
			QUALITY_ISSUE.MISSING_DESCRIPTION,
			QUALITY_ISSUE.MISSING_ORGANIZATION,
			QUALITY_ISSUE.FUTURE_PUBLISHED_AT,
			QUALITY_ISSUE.APPLY_URL_INVALID,
			QUALITY_ISSUE.LOCATION_UNPARSED,
			QUALITY_ISSUE.COMPENSATION_UNPARSED,
		]);
		expect(draft?.qualityStatus).toBe(DATA_QUALITY.SUSPECT);
		expect(draft?.publishedAt).toBeNull();
		expect(draft?.applyUrl).toBeNull();
		expect(draft?.status).toBe(OPPORTUNITY_STATUS.EXPIRED);
	});

	it("flags truncated descriptions and keeps plain text as text", (): void => {
		const draft = buildDraft(
			{
				...input,
				description: "a<b".repeat(10000),
				descriptionFormat: DESCRIPTION_FORMAT.TEXT,
			},
			NOW,
		);
		expect(draft?.descriptionText.startsWith("a<ba<b")).toBe(true);
		expect(draft?.descriptionText).toHaveLength(20000);
		expect(draft?.qualityIssues).toContain(QUALITY_ISSUE.DESCRIPTION_TRUNCATED);
	});

	it("builds the project block for freelance work", (): void => {
		const draft = buildDraft(
			{
				...input,
				type: OPPORTUNITY_TYPE.FREELANCE_PROJECT,
				pricingModel: PRICING_MODEL.HOURLY,
				compensation: parseCompensationText("$40-60/hr"),
				explicitSkills: ["Matlab and Mathematica", "PHP"],
				bidCount: 7,
			},
			NOW,
		);
		expect(draft?.job).toBeNull();
		expect(draft?.project).toMatchObject({
			pricingModel: PRICING_MODEL.HOURLY,
			hourlyRateMin: 40,
			hourlyRateMax: 60,
			budgetMin: null,
			bidCount: 7,
		});
		expect(draft?.skills).toEqual(
			expect.arrayContaining(["php", "matlab and mathematica"]),
		);
	});
});
