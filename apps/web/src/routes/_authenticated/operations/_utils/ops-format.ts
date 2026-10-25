import { formatDateTime, formatPercent, NOT_SET } from "@app/format";
import { OPERATIONS_UI_MESSAGE as M } from "@app/messages";
import { match, P } from "ts-pattern";

const SECOND_MS = 1_000;
const MINUTE_MS = 60_000;
const ERROR_PREVIEW_LENGTH = 60;
const ELLIPSIS = "...";

export const formatRate = (rate: number | null): string =>
	match(rate)
		.with(P.nullish, () => NOT_SET)
		.otherwise((value) => formatPercent(value));

export const formatOptionalDateTime = (value: string | null): string =>
	match(value)
		.with(P.nullish, () => NOT_SET)
		.otherwise((present) => formatDateTime(present));

export const formatDuration = (ms: number | null): string =>
	match(ms)
		.with(P.nullish, () => NOT_SET)
		.with(P.number.lt(SECOND_MS), (value) => `${value} ${M.UNIT_MS}`)
		.with(
			P.number.lt(MINUTE_MS),
			(value) => `${(value / SECOND_MS).toFixed(1)} ${M.UNIT_SECONDS}`,
		)
		.otherwise(
			(value) => `${(value / MINUTE_MS).toFixed(1)} ${M.UNIT_MINUTES}`,
		);

export const formatMoney = (cents: number, currency: string): string =>
	new Intl.NumberFormat("en-US", { style: "currency", currency }).format(
		cents / 100,
	);

export const truncateText = (
	text: string,
	length: number = ERROR_PREVIEW_LENGTH,
): string =>
	text.length > length ? `${text.slice(0, length).trimEnd()}${ELLIPSIS}` : text;
