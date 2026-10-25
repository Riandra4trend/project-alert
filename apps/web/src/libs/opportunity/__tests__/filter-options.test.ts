import { OPPORTUNITY_UI_MESSAGE, REMOTE_TYPE_LABEL } from "@app/messages";
import { REMOTE_TYPE } from "@app/schemas";
import { describe, expect, it } from "vitest";
import {
	facetOptions,
	labelOf,
	labelOptions,
	WITHIN_OPTIONS,
	withinLabel,
} from "#/libs/opportunity/filter-options.ts";

describe("filter options", () => {
	it("labels facets from the label map and falls back to the facet label", (): void => {
		expect(
			facetOptions(
				[
					{ key: REMOTE_TYPE.REMOTE, label: "remote", count: 4 },
					{ key: "elsewhere", label: "Elsewhere", count: 1 },
				],
				REMOTE_TYPE_LABEL,
			),
		).toEqual([
			{ value: REMOTE_TYPE.REMOTE, label: `${REMOTE_TYPE_LABEL.remote} (4)` },
			{ value: "elsewhere", label: "Elsewhere (1)" },
		]);
		expect(labelOf(REMOTE_TYPE_LABEL, "missing", "Fallback")).toBe("Fallback");
	});

	it("builds options from a label map without the excluded keys", (): void => {
		expect(labelOptions(REMOTE_TYPE_LABEL, [REMOTE_TYPE.UNKNOWN])).toEqual([
			{ value: REMOTE_TYPE.REMOTE, label: REMOTE_TYPE_LABEL.remote },
			{ value: REMOTE_TYPE.HYBRID, label: REMOTE_TYPE_LABEL.hybrid },
			{ value: REMOTE_TYPE.ONSITE, label: REMOTE_TYPE_LABEL.onsite },
		]);
	});

	it("names posted within windows", (): void => {
		expect(withinLabel(1)).toBe(OPPORTUNITY_UI_MESSAGE.WITHIN_DAY);
		expect(withinLabel(7)).toBe(`7 ${OPPORTUNITY_UI_MESSAGE.WITHIN_DAYS}`);
		expect(WITHIN_OPTIONS[0]).toEqual({
			value: "1",
			label: OPPORTUNITY_UI_MESSAGE.WITHIN_DAY,
		});
	});
});
