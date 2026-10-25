import { SKILL_CUSTOM_MAX } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { describe, expect, it } from "vitest";
import {
	customSkillIssue,
	exactSkillKey,
	SKILL_RULE,
} from "#/libs/profile/custom-skill.ts";
import {
	optionTerms,
	searchCountries,
	searchOptions,
	searchSkills,
	SEARCH_LIMIT,
} from "#/libs/profile/option-search.ts";
import { TAG_ISSUE } from "#/libs/profile/tag.ts";

const OPTIONS = [
	{ value: "alpha", label: "Big alpha" },
	{ value: "beta", label: "Alphabet" },
	{ value: "gamma", label: "Gamma" },
];

const valuesOf = (options: readonly { value: string }[]): readonly string[] =>
	A.map(options, (option) => option.value);

describe("searchOptions", () => {
	it("returns nothing for an empty query", (): void => {
		expect(searchOptions(OPTIONS, {}, "  ", [], 5)).toEqual([]);
	});

	it("ranks prefix matches first and excludes selected", (): void => {
		expect(valuesOf(searchOptions(OPTIONS, {}, "Alph", [], 5))).toEqual([
			"alpha",
			"beta",
		]);
		expect(valuesOf(searchOptions(OPTIONS, {}, "al", [], 5))).toEqual([
			"alpha",
			"beta",
		]);
		expect(valuesOf(searchOptions(OPTIONS, {}, "pha", ["beta"], 5))).toEqual([
			"alpha",
		]);
	});

	it("ranks contains-only matches after prefix ones", (): void => {
		expect(valuesOf(searchOptions(OPTIONS, {}, "a", [], 5))).toEqual([
			"alpha",
			"beta",
			"gamma",
		]);
		expect(valuesOf(searchOptions(OPTIONS, {}, "mm", [], 5))).toEqual([
			"gamma",
		]);
	});

	it("matches aliases and respects the limit", (): void => {
		expect(
			valuesOf(searchOptions(OPTIONS, { gamma: ["third"] }, "thi", [], 5)),
		).toEqual(["gamma"]);
		expect(A.length(searchOptions(OPTIONS, {}, "a", [], 1))).toBe(1);
	});

	it("collects label, value and alias terms", (): void => {
		expect(optionTerms(OPTIONS[2], { gamma: ["g"] })).toEqual([
			"gamma",
			"gamma",
			"g",
		]);
	});
});

describe("taxonomy search", () => {
	it("finds skills by alias", (): void => {
		expect(valuesOf(searchSkills("golang", []))).toContain("go");
		expect(A.length(searchSkills("a", []))).toBeLessThanOrEqual(SEARCH_LIMIT);
	});

	it("finds countries by name and alias", (): void => {
		expect(valuesOf(searchCountries("deutsch", []))).toEqual(["DE"]);
		expect(valuesOf(searchCountries("germ", ["DE"]))).toEqual([]);
	});
});

describe("custom skills", () => {
	it("finds an exact taxonomy key by key, label or alias", (): void => {
		expect(exactSkillKey("TypeScript")).toBe("typescript");
		expect(exactSkillKey("ts")).toBe("typescript");
		expect(exactSkillKey("node_js")).toBe("node_js");
		expect(exactSkillKey("my niche tool")).toBeNull();
	});

	it("validates a custom entry", (): void => {
		expect(customSkillIssue([], "My Niche Tool")).toBeNull();
		expect(customSkillIssue([], "")).toBe(TAG_ISSUE.EMPTY);
		expect(customSkillIssue([], "x".repeat(SKILL_CUSTOM_MAX + 1))).toBe(
			TAG_ISSUE.TOO_LONG,
		);
		expect(customSkillIssue(["my tool"], " My  Tool")).toBe(
			TAG_ISSUE.DUPLICATE,
		);
		expect(customSkillIssue([], "golang")).toBe(TAG_ISSUE.TAXONOMY);
		expect(customSkillIssue(["go"], "golang")).toBe(TAG_ISSUE.DUPLICATE);
	});

	it("caps the number of skills", (): void => {
		const full = A.makeWithIndex(SKILL_RULE.maxItems, (index) => `s${index}`);
		expect(customSkillIssue(full, "another")).toBe(TAG_ISSUE.LIMIT);
	});
});
