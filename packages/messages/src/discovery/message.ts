export const DISCOVERY_MESSAGE = {
	SEARCH_NOT_FOUND: "Search not found.",
	RESULT_NOT_FOUND: "Result not found.",
	SEARCH_LIMIT: (limit: number): string =>
		`Your plan allows ${limit} saved ${limit === 1 ? "search" : "searches"}. Delete one or upgrade to add more.`,
	MONITORING_NOT_ALLOWED:
		"Monitoring is not included in your plan. Upgrade to have searches run automatically.",
	ALERTS_NOT_ALLOWED:
		"Email alerts for searches are not included in your plan. Upgrade to get them.",
	DIGEST_SUBJECT: (count: number, name: string): string =>
		`${count} new ${count === 1 ? "result" : "results"} for ${name}`,
	DIGEST_INTRO: (name: string): string =>
		`Your search "${name}" found new opportunities worth a look.`,
	DIGEST_TIER_SECTION: (tier: string): string => `${tier} results`,
	DIGEST_SCORE: (score: number): string => `Score ${score} of 100`,
	SUGGESTED_NAME_FALLBACK: "New search",
} as const;
