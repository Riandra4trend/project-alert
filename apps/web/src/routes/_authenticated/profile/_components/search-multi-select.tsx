import { Button } from "@app/components/ui/button";
import { Field } from "@app/components/ui/field";
import { Input } from "@app/components/ui/input";
import { PROFILE_UI_MESSAGE } from "@app/messages";
import { A } from "@mobily/ts-belt";
import { Plus } from "lucide-react";
import type { FC, ReactElement } from "react";
import { FieldCounter } from "#/routes/_authenticated/_components/field-counter.tsx";
import { SelectedChips } from "#/routes/_authenticated/profile/_components/selected-chips.tsx";
import {
	type TCustomIssue,
	type TOptionSearch,
	useSearchMultiSelect,
} from "#/routes/_authenticated/profile/_hooks/use-search-multi-select.ts";

type TSearchMultiSelectProps = {
	id: string;
	label: string;
	description: string;
	placeholder: string;
	matchesLabel: string;
	selected: readonly string[];
	max: number;
	search: TOptionSearch;
	customIssue?: TCustomIssue;
	labelOf: (value: string) => string;
	onChange: (next: string[]) => void;
};

const FIELD = PROFILE_UI_MESSAGE.FIELD;

export const SearchMultiSelect: FC<TSearchMultiSelectProps> = (
	props,
): ReactElement => {
	const select = useSearchMultiSelect({
		selected: props.selected,
		max: props.max,
		search: props.search,
		customIssue: props.customIssue,
		onChange: props.onChange,
	});

	return (
		<div className="flex flex-col gap-3">
			<Field
				id={props.id}
				label={props.label}
				description={props.description}
				labelAside={
					<FieldCounter length={A.length(props.selected)} max={props.max} />
				}
			>
				{(control): ReactElement => (
					<Input
						{...control}
						type="search"
						autoComplete="off"
						aria-autocomplete="list"
						aria-controls={`${props.id}-matches`}
						placeholder={props.placeholder}
						value={select.query}
						onChange={(event) => select.onQueryChange(event.target.value)}
						onKeyDown={select.onKeyDown}
					/>
				)}
			</Field>
			<div id={`${props.id}-matches`} aria-live="polite" className="contents">
				{!A.isEmpty(select.matches) && (
					<ul aria-label={props.matchesLabel} className="flex flex-wrap gap-2">
						{A.map(select.matches, (option) => (
							<li key={option.value}>
								<Button
									type="button"
									variant="outline"
									size="sm"
									disabled={select.atCap}
									onClick={() => select.onPick(option.value)}
								>
									<Plus aria-hidden />
									{option.label}
								</Button>
							</li>
						))}
					</ul>
				)}
				{select.canAddCustom && (
					<Button
						type="button"
						variant="secondary"
						size="sm"
						className="self-start"
						onClick={select.onAddCustom}
					>
						<Plus aria-hidden />
						{`${FIELD.ADD_CUSTOM_SKILL}: ${select.customValue}`}
					</Button>
				)}
				{select.notice !== null && (
					<p className="text-xs text-muted-foreground">{select.notice}</p>
				)}
				{select.atCap && (
					<p className="text-xs text-muted-foreground">{FIELD.LIMIT_REACHED}</p>
				)}
			</div>
			<SelectedChips
				label={`${FIELD.SELECTED} ${props.label}`}
				values={props.selected}
				labelOf={props.labelOf}
				onRemove={select.onRemove}
			/>
		</div>
	);
};
