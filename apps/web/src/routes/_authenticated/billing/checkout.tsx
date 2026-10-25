import { BILLING_UI_MESSAGE } from "@app/messages";
import { createFileRoute } from "@tanstack/react-router";
import type { FC, ReactElement } from "react";
import { match, P } from "ts-pattern";
import {
	checkoutSearchSchema,
	checkoutSessionOf,
} from "#/libs/subscription/checkout-search.ts";
import { CheckoutInvalid } from "#/routes/_authenticated/billing/_components/checkout-invalid.tsx";
import { CheckoutSimulator } from "#/routes/_authenticated/billing/_components/checkout-simulator.tsx";

const CheckoutPage: FC = (): ReactElement => {
	const sessionId = checkoutSessionOf(Route.useSearch());

	return (
		<div className="mx-auto flex w-full max-w-xl flex-col gap-6">
			<h1 className="text-xl font-semibold">
				{BILLING_UI_MESSAGE.CHECKOUT.TITLE}
			</h1>
			{match(sessionId)
				.with(P.string, (id) => <CheckoutSimulator sessionId={id} />)
				.otherwise(() => (
					<CheckoutInvalid />
				))}
		</div>
	);
};

export const Route = createFileRoute("/_authenticated/billing/checkout")({
	validateSearch: checkoutSearchSchema,
	component: CheckoutPage,
});
