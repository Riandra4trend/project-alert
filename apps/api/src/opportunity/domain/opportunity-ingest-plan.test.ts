import { OPPORTUNITY_STATUS } from "@app/schemas";
import { describe, expect, it } from "vitest";
import type { TOpportunityDraft } from "#/opportunity/domain/opportunity-draft.ts";
import {
	draftOf,
	SEEN_AT,
} from "#/opportunity/domain/opportunity-fixtures.test-support.ts";
import { ingestOutcomeOf } from "#/opportunity/domain/opportunity-ingest-outcome.ts";
import {
	duplicateTargetOf,
	INGEST_ACTION,
	ingestPlan,
	sourceKeyOf,
	type TCanonicalCandidate,
	type TFingerprintedDraft,
} from "#/opportunity/domain/opportunity-ingest-plan.ts";
import { fingerprintOf } from "#/opportunity/domain/opportunity-normalize.ts";
import { daysBefore } from "#/opportunity/domain/opportunity-time.ts";

const itemOf = (
	patch: Partial<TOpportunityDraft> = {},
): TFingerprintedDraft => {
	const draft = draftOf(patch);
	return { draft, fingerprint: fingerprintOf(draft) };
};

const candidateOf = (
	patch: Partial<TCanonicalCandidate> = {},
): TCanonicalCandidate => ({
	id: "canonical",
	sourceId: "board-b",
	dedupeKey: itemOf().fingerprint.dedupeKey,
	firstSeenAt: daysBefore(SEEN_AT, 3),
	...patch,
});

const idsFrom = (ids: readonly string[]): (() => string) => {
	const queue = [...ids];
	return (): string => queue.shift() ?? "exhausted";
};

describe("duplicateTargetOf", () => {
	it("links to a canonical row of another source seen within 30 days", (): void => {
		expect(duplicateTargetOf(itemOf(), [candidateOf()], SEEN_AT)).toBe(
			"canonical",
		);
	});

	it("ignores the same source, stale rows, other keys and unknown organizations", (): void => {
		expect(
			duplicateTargetOf(
				itemOf(),
				[candidateOf({ sourceId: "board-a" })],
				SEEN_AT,
			),
		).toBeNull();
		expect(
			duplicateTargetOf(
				itemOf(),
				[candidateOf({ firstSeenAt: daysBefore(SEEN_AT, 31) })],
				SEEN_AT,
			),
		).toBeNull();
		expect(
			duplicateTargetOf(
				itemOf(),
				[candidateOf({ dedupeKey: "other" })],
				SEEN_AT,
			),
		).toBeNull();
		const anonymous = itemOf({ organizationName: null });
		expect(
			duplicateTargetOf(
				anonymous,
				[candidateOf({ dedupeKey: anonymous.fingerprint.dedupeKey })],
				SEEN_AT,
			),
		).toBeNull();
	});

	it("prefers the earliest canonical row", (): void => {
		const candidates = [
			candidateOf({ id: "later", firstSeenAt: daysBefore(SEEN_AT, 1) }),
			candidateOf({ id: "earlier", firstSeenAt: daysBefore(SEEN_AT, 5) }),
		];
		expect(duplicateTargetOf(itemOf(), candidates, SEEN_AT)).toBe("earlier");
	});
});

describe("ingestPlan", () => {
	it("creates, links a cross-source duplicate in the same chunk and reports outcomes", (): void => {
		const items = [
			itemOf({ sourceId: "board-a", sourceOpportunityId: "a-1" }),
			itemOf({ sourceId: "board-b", sourceOpportunityId: "b-1" }),
		];
		const steps = ingestPlan(
			items,
			new Map(),
			[],
			SEEN_AT,
			idsFrom(["id-a", "id-b"]),
		);

		expect(steps).toMatchObject([
			{
				action: INGEST_ACTION.CREATE,
				id: "id-a",
				duplicateOfId: null,
				matchable: true,
			},
			{
				action: INGEST_ACTION.CREATE,
				id: "id-b",
				duplicateOfId: "id-a",
				matchable: false,
			},
		]);
		expect(ingestOutcomeOf(steps)).toEqual({
			created: 2,
			updated: 0,
			unchanged: 0,
			createdIds: ["id-a", "id-b"],
			matchableIds: ["id-a"],
		});
	});

	it("keeps the last draft per source id and never re-alerts existing rows", (): void => {
		const known = itemOf({ sourceOpportunityId: "a-2" });
		const existing = new Map([
			[
				sourceKeyOf("board-a", "a-2"),
				{
					id: "row-2",
					sourceId: "board-a",
					sourceOpportunityId: "a-2",
					contentHash: "stale",
					status: OPPORTUNITY_STATUS.ACTIVE,
				},
			],
		]);
		const steps = ingestPlan(
			[itemOf({ title: "First" }), itemOf({ title: "Second" }), known],
			existing,
			[],
			SEEN_AT,
			idsFrom(["id-1"]),
		);
		const outcome = ingestOutcomeOf(steps);

		expect(steps).toHaveLength(2);
		expect(steps[0]).toMatchObject({
			action: INGEST_ACTION.CREATE,
			item: { draft: { title: "Second" } },
		});
		expect(outcome.updated).toBe(1);
		expect(outcome.matchableIds).toEqual(["id-1"]);
	});

	it("does not offer closed records for matching", (): void => {
		const steps = ingestPlan(
			[itemOf({ status: OPPORTUNITY_STATUS.CLOSED })],
			new Map(),
			[],
			SEEN_AT,
			idsFrom(["id-1"]),
		);
		expect(ingestOutcomeOf(steps).matchableIds).toEqual([]);
	});
});
