import type { TEntitlements } from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { Check, Minus } from "lucide-react";
import type { FC, ReactElement } from "react";
import { entitlementLines } from "#/libs/subscription/entitlement-lines.ts";

type TEntitlementListProps = {
	entitlements: TEntitlements;
};

export const EntitlementList: FC<TEntitlementListProps> = (
	props,
): ReactElement => (
	<ul className="flex flex-col gap-2 text-sm">
		{A.map(entitlementLines(props.entitlements), (line) => (
			<li key={line.key} className="flex items-start gap-2">
				{line.included ? (
					<Check aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
				) : (
					<Minus
						aria-hidden
						className="mt-0.5 size-4 shrink-0 text-muted-foreground"
					/>
				)}
				<span className={line.included ? undefined : "text-muted-foreground"}>
					{line.label}
				</span>
			</li>
		))}
	</ul>
);
