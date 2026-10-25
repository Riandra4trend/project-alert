import { NOT_SET } from "@app/format";
import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import { RUN_STATUS } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { describe, expect, it } from "vitest";
import { configEntries } from "#/routes/_authenticated/operations/_utils/config-entries.ts";
import {
	enumOptions,
	enumValueOf,
	enumValuesOf,
} from "#/routes/_authenticated/operations/_utils/enum-filter.ts";
import {
	parseNumberInput,
	rangeHint,
} from "#/routes/_authenticated/operations/_utils/number-input.ts";
import {
	formatDuration,
	formatMoney,
	formatOptionalDateTime,
	formatRate,
	truncateText,
} from "#/routes/_authenticated/operations/_utils/ops-format.ts";
import { toggleValue } from "#/routes/_authenticated/operations/_utils/toggle-value.ts";

describe("formatting", () => {
	it("formats nullable values with a dash", (): void => {
		expect(formatRate(null)).toBe(NOT_SET);
		expect(formatRate(0.5)).toBe("50%");
		expect(formatOptionalDateTime(null)).toBe(NOT_SET);
		expect(formatOptionalDateTime("2026-01-01T00:00:00.000Z")).not.toBe(
			NOT_SET,
		);
	});

	it("formats durations by magnitude", (): void => {
		expect(formatDuration(null)).toBe(NOT_SET);
		expect(formatDuration(250)).toBe(`250 ${M.UNIT_MS}`);
		expect(formatDuration(2_500)).toBe(`2.5 ${M.UNIT_SECONDS}`);
		expect(formatDuration(90_000)).toBe(`1.5 ${M.UNIT_MINUTES}`);
	});

	it("formats money and truncates long text", (): void => {
		expect(formatMoney(1234, "EUR")).toContain("12.34");
		expect(truncateText("short")).toBe("short");
		expect(truncateText("abcdefghij", 4)).toBe("abcd...");
	});
});

describe("small helpers", () => {
	it("parses number inputs", (): void => {
		expect(parseNumberInput(" ")).toBeNull();
		expect(parseNumberInput("42")).toBe(42);
		expect(rangeHint("Range", 1, 5)).toBe("Range: 1 - 5");
	});

	it("narrows enum values", (): void => {
		expect(enumValueOf(RUN_STATUS, "failed")).toBe(RUN_STATUS.FAILED);
		expect(enumValueOf(RUN_STATUS, "nope")).toBeUndefined();
		expect(enumValuesOf(RUN_STATUS, ["failed", "x"])).toEqual([
			RUN_STATUS.FAILED,
		]);
		expect(A.length(enumOptions(RUN_STATUS, (value) => value))).toBe(7);
	});

	it("toggles values without duplicates", (): void => {
		expect(toggleValue(["a"], "a", true)).toEqual(["a"]);
		expect(toggleValue(["a"], "b", true)).toEqual(["a", "b"]);
		expect(toggleValue(["a", "b"], "a", false)).toEqual(["b"]);
	});

	it("lists config entries sorted with readable values", (): void => {
		expect(configEntries({ z: "text", a: { n: 1 }, m: 3 })).toEqual([
			{ key: "a", value: '{"n":1}' },
			{ key: "m", value: "3" },
			{ key: "z", value: "text" },
		]);
		expect(configEntries({ u: undefined })).toEqual([
			{ key: "u", value: "undefined" },
		]);
	});
});
