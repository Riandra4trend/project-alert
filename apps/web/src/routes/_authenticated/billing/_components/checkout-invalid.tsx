import { Button } from "@app/components/ui/button";
import {
	Card,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@app/components/ui/card";
import { BILLING_UI_MESSAGE } from "@app/messages";
import { Link } from "@tanstack/react-router";
import type { FC, ReactElement } from "react";

const MSG = BILLING_UI_MESSAGE.CHECKOUT;

export const CheckoutInvalid: FC = (): ReactElement => (
	<Card role="alert">
		<CardHeader>
			<CardTitle>{MSG.INVALID_TITLE}</CardTitle>
			<CardDescription>{MSG.INVALID_DESCRIPTION}</CardDescription>
		</CardHeader>
		<CardFooter>
			<Button asChild variant="outline">
				<Link to="/billing">{MSG.BACK_TO_BILLING}</Link>
			</Button>
		</CardFooter>
	</Card>
);
