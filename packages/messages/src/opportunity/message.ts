export const OPPORTUNITY_MESSAGE = {
	TITLE: "Opportunities",
	NOT_FOUND: "This opportunity could not be found.",
	LOCKED_UNTIL: (unlocksAt: string): string =>
		`This opportunity unlocks for free accounts on ${unlocksAt}. Upgrade your plan to see new opportunities as soon as they are found.`,
	SAVED_LIMIT: (limit: number): string =>
		`Your plan keeps up to ${limit} saved opportunities. Remove one or upgrade your plan to save more.`,
	SAVED_UNAVAILABLE:
		"Saving opportunities is not included in your plan. Upgrade your plan to save opportunities.",
	SEARCH_LIMIT: (limit: number): string =>
		`Your plan keeps up to ${limit} saved searches. Remove one or upgrade your plan to save more.`,
	SEARCH_UNAVAILABLE:
		"Saved searches are not included in your plan. Upgrade your plan to save searches.",
	SEARCH_NOT_FOUND: "This saved search could not be found.",
	NOT_DUPLICATE: "This opportunity is not linked to another listing.",
	UTC_SUFFIX: "UTC",
} as const;
