import { Button } from "@app/components/ui/button";
import { Field } from "@app/components/ui/field";
import { Input } from "@app/components/ui/input";
import { PROFILE_UI_MESSAGE } from "@app/messages";
import { A } from "@mobily/ts-belt";
import type { FC, ReactElement } from "react";
import type { TTagRule } from "#/libs/profile/tag.ts";
import { FieldCounter } from "#/routes/_authenticated/_components/field-counter.tsx";
import { SelectedChips } from "#/routes/_authenticated/profile/_components/selected-chips.tsx";
import { useTagInput } from "#/routes/_authenticated/profile/_hooks/use-tag-input.ts";

type TTagInputProps = {
	id: string;
	label: string;
	description: string;
	values: readonly string[];
	rule: TTagRule;
	onChange: (next: string[]) => void;
};

const FIELD = PROFILE_UI_MESSAGE.FIELD;

export const TagInput: FC<TTagInputProps> = (props): ReactElement => {
	const tags = useTagInput({
		values: props.values,
		rule: props.rule,
		onChange: props.onChange,
	});

	return (
		<div className="flex flex-col gap-3">
			<Field
				id={props.id}
				label={props.label}
				description={props.description}
				labelAside={
					<FieldCounter
						length={A.length(props.values)}
						max={props.rule.maxItems}
					/>
				}
			>
				{(control): ReactElement => (
					<div className="flex gap-2">
						<Input
							{...control}
							autoComplete="off"
							placeholder={FIELD.TAG_PLACEHOLDER}
							maxLength={props.rule.maxLength}
							value={tags.draft}
							onChange={(event) => tags.onDraftChange(event.target.value)}
							onKeyDown={tags.onKeyDown}
						/>
						<Button type="button" variant="outline" onClick={tags.onAdd}>
							{FIELD.ADD}
						</Button>
					</div>
				)}
			</Field>
			{tags.notice !== null && (
				<p role="status" className="text-xs text-destructive">
					{tags.notice}
				</p>
			)}
			<SelectedChips
				label={`${FIELD.SELECTED} ${props.label}`}
				values={props.values}
				onRemove={tags.onRemove}
			/>
		</div>
	);
};
