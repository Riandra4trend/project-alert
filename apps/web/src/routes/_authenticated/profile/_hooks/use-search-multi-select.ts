import { PROFILE_UI_MESSAGE } from "@app/messages";
import { A, S } from "@mobily/ts-belt";
import { type KeyboardEvent, useState } from "react";
import { match, P } from "ts-pattern";
import type { TOption } from "#/libs/opportunity/filter-options.ts";
import { addCapped, isAtCap, removeItem } from "#/libs/profile/capped-list.ts";
import { normalizeTag, type TTagIssue } from "#/libs/profile/tag.ts";

const KEY = {
	ENTER: "Enter",
	ESCAPE: "Escape",
} as const;

export type TOptionSearch = (
	query: string,
	selected: readonly string[],
) => readonly TOption[];

export type TCustomIssue = (
	selected: readonly string[],
	query: string,
) => TTagIssue | null;

export type TSearchMultiSelectConfig = {
	selected: readonly string[];
	max: number;
	search: TOptionSearch;
	customIssue?: TCustomIssue;
	onChange: (next: string[]) => void;
};

export type TSearchMultiSelect = {
	query: string;
	matches: readonly TOption[];
	atCap: boolean;
	customValue: string;
	canAddCustom: boolean;
	notice: string | null;
	onQueryChange: (value: string) => void;
	onPick: (value: string) => void;
	onRemove: (value: string) => void;
	onAddCustom: () => void;
	onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
};

export const useSearchMultiSelect = (
	config: TSearchMultiSelectConfig,
): TSearchMultiSelect => {
	const [query, setQuery] = useState("");
	const matches = config.search(query, config.selected);
	const customValue = normalizeTag(query);
	const issue = match(config.customIssue)
		.with(P.nullish, (): null => null)
		.otherwise((check) => check(config.selected, query));
	const canAddCustom = config.customIssue !== undefined && issue === null;
	const notice = match({
		empty: S.isEmpty(customValue),
		hasMatches: !A.isEmpty(matches),
		canAddCustom,
		issue,
	})
		.with({ empty: true }, (): null => null)
		.with({ hasMatches: true }, (): null => null)
		.with({ canAddCustom: true }, (): null => null)
		.with(
			{ issue: P.string },
			(state): string => PROFILE_UI_MESSAGE.ISSUE[state.issue],
		)
		.otherwise((): string => PROFILE_UI_MESSAGE.FIELD.NO_MATCHES);

	const onPick = (value: string): void => {
		config.onChange([...addCapped(config.selected, value, config.max)]);
		setQuery("");
	};

	const onAddCustom = (): void => {
		match(canAddCustom)
			.with(true, (): void => onPick(customValue))
			.otherwise((): void => undefined);
	};

	const onKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
		match(event.key)
			.with(KEY.ENTER, (): void => {
				event.preventDefault();
				match(A.head(matches))
					.with(P.nullish, onAddCustom)
					.otherwise((first): void => onPick(first.value));
			})
			.with(KEY.ESCAPE, (): void => setQuery(""))
			.otherwise((): void => undefined);
	};

	return {
		query,
		matches,
		atCap: isAtCap(config.selected, config.max),
		customValue,
		canAddCustom,
		notice,
		onQueryChange: setQuery,
		onPick,
		onRemove: (value): void =>
			config.onChange([...removeItem(config.selected, value)]),
		onAddCustom,
		onKeyDown,
	};
};
