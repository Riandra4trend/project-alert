import { PROFILE_LIMIT } from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	addCapped,
	isAtCap,
	removeItem,
	toggleCapped,
	toggleKnown,
	UNCAPPED,
} from "#/libs/profile/capped-list.ts";
import {
	addTag,
	dedupeTags,
	KEYWORD_RULE,
	normalizeTag,
	TAG_ISSUE,
	tagIssue,
} from "#/libs/profile/tag.ts";

const RULE = { maxItems: 2, maxLength: 5 };

describe("capped list", () => {
	it("adds an item while below the cap", (): void => {
		expect(addCapped(["a"], "b", 2)).toEqual(["a", "b"]);
	});

	it("keeps the list when full or already present", (): void => {
		expect(addCapped(["a", "b"], "c", 2)).toEqual(["a", "b"]);
		expect(addCapped(["a"], "a", 2)).toEqual(["a"]);
	});

	it("toggles items in and out", (): void => {
		expect(toggleCapped(["a"], "a", 2)).toEqual([]);
		expect(toggleCapped(["a"], "b", 2)).toEqual(["a", "b"]);
		expect(toggleCapped(["a", "b"], "c", 2)).toEqual(["a", "b"]);
		expect(toggleCapped(["a", "b"], "c", UNCAPPED)).toEqual(["a", "b", "c"]);
	});

	it("removes an item and reports the cap", (): void => {
		expect(removeItem(["a", "b"], "a")).toEqual(["b"]);
		expect(isAtCap(["a", "b"], 2)).toBe(true);
		expect(isAtCap(["a"], 2)).toBe(false);
	});

	it("toggles only known keys", (): void => {
		const keys = ["x", "y"];
		expect(toggleKnown(["x"], keys, "y")).toEqual(["x", "y"]);
		expect(toggleKnown(["x"], keys, "x")).toEqual([]);
		expect(toggleKnown(["x"], keys, "z")).toEqual(["x"]);
	});
});

describe("tags", () => {
	it("normalizes whitespace and case", (): void => {
		expect(normalizeTag("  Remote   First ")).toBe("remote first");
	});

	it("reports the first issue", (): void => {
		expect(tagIssue([], "", RULE)).toBe(TAG_ISSUE.EMPTY);
		expect(tagIssue([], "toolong", RULE)).toBe(TAG_ISSUE.TOO_LONG);
		expect(tagIssue(["go"], "go", RULE)).toBe(TAG_ISSUE.DUPLICATE);
		expect(tagIssue(["a", "b"], "c", RULE)).toBe(TAG_ISSUE.LIMIT);
		expect(tagIssue(["a"], "c", RULE)).toBeNull();
	});

	it("adds only valid tags", (): void => {
		expect(addTag(["a"], " B ", RULE)).toEqual(["a", "b"]);
		expect(addTag(["a"], "A", RULE)).toEqual(["a"]);
	});

	it("dedupes and drops empty tags", (): void => {
		expect(dedupeTags(["Rust", "rust ", " ", "go"])).toEqual(["rust", "go"]);
	});

	it("uses the profile keyword limits", (): void => {
		expect(KEYWORD_RULE.maxItems).toBe(PROFILE_LIMIT.KEYWORDS_MAX);
		expect(KEYWORD_RULE.maxLength).toBe(PROFILE_LIMIT.KEYWORD_MAX_LENGTH);
	});
});
