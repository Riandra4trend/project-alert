import { OPPORTUNITY_STATUS, OPPORTUNITY_TYPE } from "@app/schemas";
import { describe, expect, it } from "vitest";
import { draftOf } from "#/opportunity/domain/opportunity-fixtures.test-support.ts";
import {
	contentHashOf,
	dedupeKeyOf,
	fingerprintOf,
	organizationNormalize,
	textNormalize,
} from "#/opportunity/domain/opportunity-normalize.ts";

const SHA256_HEX = /^[0-9a-f]{64}$/;

describe("textNormalize", () => {
	it("lowercases, strips punctuation, accents and emoji, and collapses spaces", (): void => {
		expect(textNormalize("  Senior   Back-End  Engineer!! 🚀 ")).toBe(
			"senior back end engineer",
		);
		expect(textNormalize("Développeur Café")).toBe("developpeur cafe");
	});
});

describe("organizationNormalize", () => {
	it("drops trailing company suffixes", (): void => {
		expect(organizationNormalize("Acme, Inc.")).toBe("acme");
		expect(organizationNormalize("Acme Pty Ltd")).toBe("acme");
		expect(organizationNormalize("Widgets GmbH")).toBe("widgets");
		expect(organizationNormalize("Northwind LLC")).toBe("northwind");
	});

	it("keeps a name made only of a suffix and returns null for nothing", (): void => {
		expect(organizationNormalize("Limited")).toBe("limited");
		expect(organizationNormalize(null)).toBeNull();
		expect(organizationNormalize(" ✨ ")).toBeNull();
	});
});

describe("contentHashOf", () => {
	it("is a stable sha256 that ignores list order", (): void => {
		const first = contentHashOf(draftOf({ skills: ["go", "sql"] }));
		const second = contentHashOf(draftOf({ skills: ["sql", "go"] }));

		expect(first).toMatch(SHA256_HEX);
		expect(first).toBe(second);
	});

	it("changes when the status or the typed block changes", (): void => {
		const base = draftOf();
		const closed = draftOf({ status: OPPORTUNITY_STATUS.CLOSED });
		const raised = draftOf({
			job: base.job === null ? null : { ...base.job, salaryAnnualMax: 150_000 },
		});

		expect(contentHashOf(closed)).not.toBe(contentHashOf(base));
		expect(contentHashOf(raised)).not.toBe(contentHashOf(base));
	});

	it("ignores source metadata", (): void => {
		expect(contentHashOf(draftOf({ sourceMetadata: { page: 2 } }))).toBe(
			contentHashOf(draftOf()),
		);
	});
});

describe("dedupeKeyOf", () => {
	it("matches the same role at the same organization across sources", (): void => {
		const left = fingerprintOf(draftOf({ sourceId: "board-a" }));
		const right = fingerprintOf(
			draftOf({
				sourceId: "board-b",
				title: "Senior Backend Engineer ",
				organizationName: "ACME, Inc",
			}),
		);

		expect(left.dedupeKey).toMatch(SHA256_HEX);
		expect(left.dedupeKey).toBe(right.dedupeKey);
	});

	it("separates types and organizations", (): void => {
		const job = dedupeKeyOf(OPPORTUNITY_TYPE.JOB, "acme", "designer");

		expect(
			dedupeKeyOf(OPPORTUNITY_TYPE.FREELANCE_PROJECT, "acme", "designer"),
		).not.toBe(job);
		expect(dedupeKeyOf(OPPORTUNITY_TYPE.JOB, "globex", "designer")).not.toBe(
			job,
		);
	});
});
