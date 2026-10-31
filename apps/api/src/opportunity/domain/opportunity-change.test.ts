import { OPPORTUNITY_STATUS } from "@app/schemas";
import { describe, expect, it } from "vitest";
import type { TOpportunityDraft } from "#/opportunity/domain/opportunity-draft.ts";
import { draftOf } from "#/opportunity/domain/opportunity-fixtures.test-support.ts";
import {
	changeStepOf,
	INGEST_ACTION,
	type TExistingOpportunity,
	type TFingerprintedDraft,
} from "#/opportunity/domain/opportunity-ingest-plan.ts";
import { fingerprintOf } from "#/opportunity/domain/opportunity-normalize.ts";

const itemOf = (
	patch: Partial<TOpportunityDraft> = {},
): TFingerprintedDraft => {
	const draft = draftOf(patch);
	return { draft, fingerprint: fingerprintOf(draft) };
};

describe("changeStepOf", () => {
	const item = itemOf();
	const existing: TExistingOpportunity = {
		id: "row-1",
		sourceId: "board-a",
		sourceOpportunityId: "a-1",
		contentHash: item.fingerprint.contentHash,
		status: OPPORTUNITY_STATUS.ACTIVE,
	};

	it("only touches a row whose content is unchanged", (): void => {
		expect(changeStepOf(existing, item)).toEqual({
			action: INGEST_ACTION.TOUCH,
			id: "row-1",
		});
	});

	it("updates a changed row and flags a status change", (): void => {
		const closed = itemOf({ status: OPPORTUNITY_STATUS.CLOSED });
		expect(changeStepOf(existing, closed)).toMatchObject({
			action: INGEST_ACTION.UPDATE,
			id: "row-1",
			statusChanged: true,
		});
		expect(
			changeStepOf(existing, itemOf({ title: "Staff Engineer" })),
		).toMatchObject({
			statusChanged: false,
		});
	});
});
