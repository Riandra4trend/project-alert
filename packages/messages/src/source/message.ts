export const SOURCE_MESSAGE = {
	TITLE: "Sources",
	NOT_FOUND: "Source not found.",
	BLOCKED: "This source is blocked and cannot be run.",
	RUN_STALE:
		"The run never started or stopped reporting progress, so it was marked as failed.",
	RUN_BUDGET_EXCEEDED: "The run exceeded its time budget.",
	RUN_INTERNAL: "The adapter failed unexpectedly.",
	RUN_RECORDS_CAPPED: "Records beyond the configured maximum were skipped.",
	RUN_INVALID_RECORDS: "Some records were rejected by validation.",
	ADAPTER_MISSING: "No adapter is registered for this source.",
	CREDENTIAL_MISSING:
		"A required credential is not configured, so the run was skipped.",
	FETCH_SCHEME: "Only http and https URLs may be fetched.",
	ADAPTER_NO_CURRENT_THREAD:
		"No current thread was found within the configured window, so nothing was collected.",
	ADAPTER_RESPONSE_INVALID:
		"The source response did not have the expected shape.",
	FETCH_URL_INVALID: "The URL is not valid.",
	FETCH_HOST_NOT_ALLOWED: "The host is not on the source allowlist.",
	FETCH_HOST_PRIVATE: "The host resolves to a private or reserved address.",
	FETCH_HOST_UNRESOLVED: "The host could not be resolved.",
	FETCH_ROBOTS_DISALLOWED: "robots.txt disallows this path.",
	FETCH_ROBOTS_UNAVAILABLE:
		"robots.txt could not be read, so the site is treated as disallowed for this run.",
	FETCH_NETWORK: "The request failed because of a network error.",
	FETCH_TIMEOUT: "The request timed out.",
	FETCH_TOO_LARGE: "The response exceeded the size limit.",
	FETCH_TOO_MANY_REDIRECTS: "The request was redirected too many times.",
	FETCH_RATE_LIMITED: "The site is rate limiting requests.",
	FETCH_FORBIDDEN: "The site refused access.",
	FETCH_SERVER_ERROR: "The site returned a server error.",
	FETCH_HTTP_ERROR: "The site returned an unexpected status.",
} as const;
