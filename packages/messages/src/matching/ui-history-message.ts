export const ALERTS_HISTORY_MESSAGE = {
	LIST_LABEL: "Alert history",
	STATUS_FILTER: "Status",
	SCORE: "Score",
	CREATED: "Created",
	SENT: "Sent",
	NOT_SENT: "Not sent",
	SKIPPED_BECAUSE: "Skipped because",
	EMPTY:
		"No alerts have been sent yet. New matches are emailed according to your alert settings.",
	LOAD_FAILED: "Alert history could not be loaded. Try again in a moment.",
	KIND_LABEL: {
		instant: "Instant email",
		digest: "Digest email",
	},
	STATUS_LABEL: {
		pending: "Pending",
		queued: "Queued",
		sending: "Sending",
		sent: "Sent",
		failed: "Failed",
		skipped: "Skipped",
	},
	SKIP_REASON: {
		not_entitled: "your plan does not include alerts",
		channel_disabled: "email alerts were turned off",
		paused: "alerts were paused",
		opportunity_unavailable: "the opportunity is no longer available",
		stale: "the match was too old to send",
	},
} as const;
