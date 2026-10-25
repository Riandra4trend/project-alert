export const BILLING_CHECKOUT_MESSAGE = {
	TITLE: "Checkout",
	SIMULATOR_TITLE: "Development payment simulator",
	SIMULATOR_NOTICE:
		"This is a development payment simulator. No real charge happens and no payment details are collected.",
	SESSION: "Checkout session",
	CHOOSE_OUTCOME: "Choose how this payment should end.",
	SIMULATE_SUCCESS: "Simulate successful payment",
	SIMULATE_FAILURE: "Simulate failed payment",
	SUCCEEDED: "Payment succeeded. Your plan is now active.",
	FAILED: "The payment failed. Your plan has not changed.",
	INVALID_TITLE: "Checkout session missing",
	INVALID_DESCRIPTION:
		"This checkout link has no valid session. Start the upgrade again from the billing page.",
	BACK_TO_BILLING: "Back to billing",
} as const;
