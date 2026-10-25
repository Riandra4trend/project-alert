export const SOURCE_ADAPTER_KEY = {
	ARBEITNOW: "arbeitnow",
	REMOTEOK: "remoteok",
	WEWORKREMOTELY: "weworkremotely",
	HIMALAYAS: "himalayas",
	JOBICY: "jobicy",
	HN_WHOISHIRING: "hn-whoishiring",
	HN_FREELANCER: "hn-freelancer",
	FREELANCER: "freelancer",
} as const;

export type TSourceAdapterKey =
	(typeof SOURCE_ADAPTER_KEY)[keyof typeof SOURCE_ADAPTER_KEY];

export const ADAPTER_SETTING = {
	FEEDS: "feeds",
	PAGE_SIZE: "pageSize",
	MAX_THREAD_AGE_DAYS: "maxThreadAgeDays",
} as const;
