import { PROFILE_UI_MESSAGE } from "@app/messages";
import { type KeyboardEvent, useState } from "react";
import { match } from "ts-pattern";
import { removeItem } from "#/libs/profile/capped-list.ts";
import {
	addTag,
	normalizeTag,
	type TTagIssue,
	type TTagRule,
	tagIssue,
} from "#/libs/profile/tag.ts";

const KEY = {
	ENTER: "Enter",
	COMMA: ",",
} as const;

export type TTagInputConfig = {
	values: readonly string[];
	rule: TTagRule;
	onChange: (next: string[]) => void;
};

export type TTagInput = {
	draft: string;
	notice: string | null;
	onDraftChange: (value: string) => void;
	onAdd: () => void;
	onRemove: (value: string) => void;
	onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
};

export const useTagInput = (config: TTagInputConfig): TTagInput => {
	const [draft, setDraft] = useState("");
	const [issue, setIssue] = useState<TTagIssue | null>(null);

	const onAdd = (): void => {
		const found = tagIssue(config.values, normalizeTag(draft), config.rule);
		setIssue(found);
		match(found)
			.with(null, (): void => {
				config.onChange([...addTag(config.values, draft, config.rule)]);
				setDraft("");
			})
			.otherwise((): void => undefined);
	};

	const onKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
		match(event.key)
			.with(KEY.ENTER, KEY.COMMA, (): void => {
				event.preventDefault();
				onAdd();
			})
			.otherwise((): void => undefined);
	};

	return {
		draft,
		notice: issue === null ? null : PROFILE_UI_MESSAGE.ISSUE[issue],
		onDraftChange: (value): void => {
			setDraft(value);
			setIssue(null);
		},
		onAdd,
		onRemove: (value): void =>
			config.onChange([...removeItem(config.values, value)]),
		onKeyDown,
	};
};
