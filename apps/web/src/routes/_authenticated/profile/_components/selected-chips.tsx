import { Badge } from "@app/components/ui/badge";
import { PROFILE_UI_MESSAGE } from "@app/messages";
import { A } from "@mobily/ts-belt";
import { X } from "lucide-react";
import type { FC, ReactElement } from "react";

type TSelectedChipsProps = {
	label: string;
	values: readonly string[];
	labelOf?: (value: string) => string;
	onRemove: (value: string) => void;
};

const FIELD = PROFILE_UI_MESSAGE.FIELD;

export const SelectedChips: FC<TSelectedChipsProps> = (props): ReactElement =>
	A.isEmpty(props.values) ? (
		<p className="text-xs text-muted-foreground">{FIELD.NONE_SELECTED}</p>
	) : (
		<ul aria-label={props.label} className="flex flex-wrap gap-2">
			{A.map(props.values, (value) => (
				<li key={value}>
					<Badge variant="outline" className="gap-1 py-1 pr-1">
						<span className="max-w-56 truncate">
							{props.labelOf?.(value) ?? value}
						</span>
						<button
							type="button"
							aria-label={`${FIELD.REMOVE} ${props.labelOf?.(value) ?? value}`}
							className="rounded-sm p-0.5 text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
							onClick={() => props.onRemove(value)}
						>
							<X aria-hidden className="size-3" />
						</button>
					</Badge>
				</li>
			))}
		</ul>
	);
