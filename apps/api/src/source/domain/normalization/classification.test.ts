import {
	DATA_QUALITY,
	EMPLOYMENT_TYPE,
	OPPORTUNITY_CATEGORY,
	OPPORTUNITY_TYPE,
	QUALITY_ISSUE,
	SENIORITY,
} from "@app/schemas";
import { describe, expect, it } from "vitest";
import { deriveCategory } from "#/source/domain/normalization/category.ts";
import {
	classifyOpportunityType,
	employmentTypeFrom,
} from "#/source/domain/normalization/employment.ts";
import { assessQuality } from "#/source/domain/normalization/quality.ts";
import {
	resolveSeniority,
	seniorityFromTitle,
} from "#/source/domain/normalization/seniority.ts";
import { extractSkills } from "#/source/domain/normalization/skills.ts";

describe("extractSkills", () => {
	it("matches labels and aliases with symbol-aware boundaries", (): void => {
		expect(
			extractSkills("We use C++, C#, .NET, Node.js and React.", []),
		).toEqual(["cpp", "csharp", "dotnet", "node_js", "react"]);
		expect(extractSkills("Strong golang and postgres skills", [])).toEqual([
			"postgresql",
		]);
	});

	it("does not match inside other words", (): void => {
		expect(extractSkills("Experience with reactivity and scalars", [])).toEqual(
			[],
		);
		expect(extractSkills("asp.net developers", [])).toEqual(["dotnet"]);
	});

	it("takes tag-only skills from tags only", (): void => {
		expect(extractSkills("Go to the R office, see C", [])).toEqual([]);
		expect(extractSkills("", ["Go", "r", "sys admin", "Kubernetes"])).toEqual([
			"go",
			"kubernetes",
			"r",
		]);
	});
});

describe("deriveCategory", () => {
	it.each([
		["Senior Security Engineer", OPPORTUNITY_CATEGORY.SECURITY],
		["Data Scientist", OPPORTUNITY_CATEGORY.DATA_AI],
		["Site Reliability Engineer", OPPORTUNITY_CATEGORY.DEVOPS_CLOUD],
		["QA Analyst", OPPORTUNITY_CATEGORY.QA_TESTING],
		["Full-Stack Developer", OPPORTUNITY_CATEGORY.SOFTWARE_DEVELOPMENT],
		["Product Designer", OPPORTUNITY_CATEGORY.DESIGN_CREATIVE],
		["Senior Product Manager", OPPORTUNITY_CATEGORY.PRODUCT_PROJECT],
		["Growth Marketing Lead", OPPORTUNITY_CATEGORY.MARKETING],
		["Account Executive", OPPORTUNITY_CATEGORY.SALES_BUSINESS],
		["Customer Support Specialist", OPPORTUNITY_CATEGORY.CUSTOMER_SUPPORT],
		["Copywriter", OPPORTUNITY_CATEGORY.WRITING_CONTENT],
		["Staff Accountant", OPPORTUNITY_CATEGORY.FINANCE_LEGAL],
		["Senior Recruitment Officer", OPPORTUNITY_CATEGORY.HR_RECRUITING],
		["Registered Nurse", OPPORTUNITY_CATEGORY.HEALTHCARE],
		["Math Tutor", OPPORTUNITY_CATEGORY.EDUCATION],
		["Executive Assistant", OPPORTUNITY_CATEGORY.OPERATIONS_ADMIN],
	])("%s", (title, category): void => {
		expect(deriveCategory(title, [])).toBe(category);
	});

	it("falls back to hints and then null", (): void => {
		expect(deriveCategory("Ninja", ["Human Resources"])).toBe(
			OPPORTUNITY_CATEGORY.HR_RECRUITING,
		);
		expect(deriveCategory("Ninja", [])).toBeNull();
	});
});

describe("seniority", () => {
	it.each([
		["Software Engineering Intern", SENIORITY.INTERN],
		["Junior Developer", SENIORITY.JUNIOR],
		["Mid-level Designer", SENIORITY.MID],
		["Sr. Backend Engineer", SENIORITY.SENIOR],
		["Tech Lead", SENIORITY.LEAD],
		["VP of Engineering", SENIORITY.EXECUTIVE],
		["Engineering Manager", SENIORITY.UNKNOWN],
	])("%s", (title, seniority): void => {
		expect(seniorityFromTitle(title)).toBe(seniority);
	});

	it("uses source labels when the title says nothing", (): void => {
		expect(resolveSeniority("Data Scientist", ["Mid-level", "Senior"])).toBe(
			SENIORITY.MID,
		);
		expect(resolveSeniority("Senior Data Scientist", ["Any"])).toBe(
			SENIORITY.SENIOR,
		);
		expect(resolveSeniority("Data Scientist", ["Any"])).toBe(SENIORITY.UNKNOWN);
	});
});

describe("employment and opportunity type", () => {
	it.each([
		[["Full Time"], EMPLOYMENT_TYPE.FULL_TIME],
		[["Part-Time"], EMPLOYMENT_TYPE.PART_TIME],
		[["Contract"], EMPLOYMENT_TYPE.CONTRACT],
		[["Temporary"], EMPLOYMENT_TYPE.TEMPORARY],
		[["Praktikum", "internship"], EMPLOYMENT_TYPE.INTERNSHIP],
		[["Unbefristeter arbeitsvertrag"], EMPLOYMENT_TYPE.FULL_TIME],
		[["Volunteer"], EMPLOYMENT_TYPE.UNKNOWN],
	])("%j", (labels, employment): void => {
		expect(employmentTypeFrom(labels)).toBe(employment);
	});

	it("classifies independent contractors and freelancers as projects", (): void => {
		expect(classifyOpportunityType(["Contractor"])).toBe(
			OPPORTUNITY_TYPE.FREELANCE_PROJECT,
		);
		expect(classifyOpportunityType(["Medical Expert (Contractor)"])).toBe(
			OPPORTUNITY_TYPE.FREELANCE_PROJECT,
		);
		expect(classifyOpportunityType(["Freelancer / independent"])).toBe(
			OPPORTUNITY_TYPE.FREELANCE_PROJECT,
		);
		expect(classifyOpportunityType(["Contract"])).toBe(OPPORTUNITY_TYPE.JOB);
		expect(
			classifyOpportunityType(["Full-Time", "Temporary", "Internship"]),
		).toBe(OPPORTUNITY_TYPE.JOB);
	});
});

describe("assessQuality", () => {
	it("grades issues", (): void => {
		expect(assessQuality([])).toBe(DATA_QUALITY.COMPLETE);
		expect(assessQuality([QUALITY_ISSUE.MISSING_ORGANIZATION])).toBe(
			DATA_QUALITY.PARTIAL,
		);
		expect(
			assessQuality([
				QUALITY_ISSUE.MISSING_ORGANIZATION,
				QUALITY_ISSUE.FUTURE_PUBLISHED_AT,
			]),
		).toBe(DATA_QUALITY.SUSPECT);
		expect(assessQuality([QUALITY_ISSUE.COMPENSATION_IMPLAUSIBLE])).toBe(
			DATA_QUALITY.SUSPECT,
		);
	});
});
