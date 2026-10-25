import { Button } from "@app/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@app/components/ui/card";
import { BILLING_UI_MESSAGE } from "@app/messages";
import { CHECKOUT_OUTCOME } from "@app/schemas";
import { FlaskConical } from "lucide-react";
import type { FC, ReactElement } from "react";
import { useCheckoutSimulator } from "#/routes/_authenticated/billing/_hooks/use-checkout-simulator.ts";

const MSG = BILLING_UI_MESSAGE.CHECKOUT;

type TCheckoutSimulatorProps = {
	sessionId: string;
};

export const CheckoutSimulator: FC<TCheckoutSimulatorProps> = (
	props,
): ReactElement => {
	const simulator = useCheckoutSimulator(props.sessionId);

	return (
		<Card>
			<CardHeader>
				<CardTitle className="flex items-center gap-2">
					<FlaskConical aria-hidden className="size-5 shrink-0" />
					{MSG.SIMULATOR_TITLE}
				</CardTitle>
				<CardDescription>{MSG.CHOOSE_OUTCOME}</CardDescription>
			</CardHeader>
			<CardContent className="flex flex-col gap-4">
				<p
					role="note"
					className="rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-sm"
				>
					{MSG.SIMULATOR_NOTICE}
				</p>
				<dl className="grid gap-1 text-sm">
					<dt className="text-muted-foreground">{MSG.SESSION}</dt>
					<dd className="font-mono text-xs break-all">{props.sessionId}</dd>
				</dl>
			</CardContent>
			<CardFooter className="flex flex-wrap gap-2">
				<Button
					type="button"
					disabled={simulator.busy}
					onClick={(): void => simulator.complete(CHECKOUT_OUTCOME.SUCCEEDED)}
				>
					{MSG.SIMULATE_SUCCESS}
				</Button>
				<Button
					type="button"
					variant="outline"
					disabled={simulator.busy}
					onClick={(): void => simulator.complete(CHECKOUT_OUTCOME.FAILED)}
				>
					{MSG.SIMULATE_FAILURE}
				</Button>
			</CardFooter>
		</Card>
	);
};
