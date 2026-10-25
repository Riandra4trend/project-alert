export const SUBSCRIPTION_MESSAGE = {
	TITLE: "Subscription and billing",
	PLAN_FREE_NAME: "Free",
	PLAN_FREE_DESCRIPTION:
		"Browse stored opportunities after a short freshness delay and save a few favourites.",
	PLAN_PRO_NAME: "Pro",
	PLAN_PRO_DESCRIPTION:
		"Profile-based matching, instant and digest alerts, match explanations and real-time listings, billed monthly.",
	PLAN_PRO_ANNUAL_NAME: "Pro annual",
	PLAN_PRO_ANNUAL_DESCRIPTION:
		"Everything in Pro, billed once a year at a lower monthly price.",
	PLAN_NOT_FOUND: "This plan could not be found.",
	PLAN_NOT_PURCHASABLE: "This plan cannot be purchased.",
	PLAN_FREE_LOCKED:
		"The free plan cannot be deactivated or given a price, because every user falls back to it.",
	ENTITLEMENTS_INCONSISTENT:
		"Alerts need at least one channel, at least one frequency and a positive daily cap, and instant alerts need the instant frequency.",
	TRIAL_NOT_OFFERED: "This plan does not offer a free trial.",
	TRIAL_ALREADY_USED: "You have already used your free trial.",
	ALREADY_SUBSCRIBED: "You already have an active subscription or trial.",
	SUBSCRIPTION_NOT_FOUND: "You do not have a subscription.",
	NOT_CANCELABLE: "This subscription cannot be canceled in its current state.",
	NOT_RESUMABLE:
		"This subscription can no longer be resumed, because its paid period has ended.",
	BILLING_NOT_CONFIGURED:
		"Online payment is not available yet. Please try again later.",
	CHECKOUT_NOT_FOUND: "This checkout session could not be found.",
	CHECKOUT_CLOSED: "This checkout session is no longer open.",
	CHECKOUT_EXPIRED: "This checkout session has expired. Start a new checkout.",
	CHECKOUT_PAYMENT_FAILED: "The payment did not go through.",
	BILLING_EVENT_UNREADABLE: "The billing event could not be read.",
	BILLING_SIGNATURE_INVALID: "The billing event signature is invalid.",
	BILLING_PROVIDER_UNKNOWN: "This billing provider is not configured.",
	BILLING_PAYLOAD_TOO_LARGE: "The billing event is too large.",
	BILLING_TRANSITION_ILLEGAL:
		"The billing event does not apply to the subscription in its current state.",
	BILLING_EVENT_MISMATCH:
		"The billing event does not match its checkout session.",
} as const;
