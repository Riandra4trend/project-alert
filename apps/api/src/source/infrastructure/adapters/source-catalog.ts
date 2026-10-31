import {
	ACCESS_METHOD,
	OPPORTUNITY_TYPE,
	SOURCE_CATEGORY,
	type TOpportunityType,
} from "@app/schemas";
import type { TSourceCatalogEntry } from "#/source/domain/source-adapter.ts";
import {
	ADAPTER_SETTING,
	SOURCE_ADAPTER_KEY,
} from "#/source/infrastructure/adapters/adapter-keys.ts";
import { WWR_DEFAULT_FEED } from "#/source/infrastructure/adapters/weworkremotely-adapter.ts";

const BOTH_TYPES: readonly TOpportunityType[] = [
	OPPORTUNITY_TYPE.JOB,
	OPPORTUNITY_TYPE.FREELANCE_PROJECT,
];
const FREELANCE_ONLY: readonly TOpportunityType[] = [
	OPPORTUNITY_TYPE.FREELANCE_PROJECT,
];
const HN_TERMS_URL = "https://github.com/HackerNews/API";
const HN_THREAD_AGE_DAYS = 45;

type TCatalogDefaults = Pick<
	TSourceCatalogEntry,
	| "accessMethod"
	| "enabledByDefault"
	| "maxPages"
	| "maxRecords"
	| "concurrency"
	| "rateLimitPerMinute"
	| "timeoutMs"
	| "failureThreshold"
	| "settings"
>;

const DEFAULTS: TCatalogDefaults = {
	accessMethod: ACCESS_METHOD.API,
	enabledByDefault: true,
	maxPages: 1,
	maxRecords: 500,
	concurrency: 1,
	rateLimitPerMinute: 10,
	timeoutMs: 20_000,
	failureThreshold: 5,
	settings: {},
};

export const SOURCE_CATALOG: readonly TSourceCatalogEntry[] = [
	{
		...DEFAULTS,
		id: SOURCE_ADAPTER_KEY.ARBEITNOW,
		name: "Arbeitnow",
		category: SOURCE_CATEGORY.JOB_PORTAL,
		opportunityTypes: BOTH_TYPES,
		websiteUrl: "https://www.arbeitnow.com",
		listingUrl: "https://www.arbeitnow.com/api/job-board-api",
		termsUrl: "https://www.arbeitnow.com/terms",
		adapter: SOURCE_ADAPTER_KEY.ARBEITNOW,
		attribution: "Listing from Arbeitnow (arbeitnow.com)",
		intervalMinutes: 120,
		maxRecords: 300,
		rateLimitPerMinute: 10,
	},
	{
		...DEFAULTS,
		id: SOURCE_ADAPTER_KEY.REMOTEOK,
		name: "Remote OK",
		category: SOURCE_CATEGORY.SPECIALIST_BOARD,
		opportunityTypes: BOTH_TYPES,
		websiteUrl: "https://remoteok.com",
		listingUrl: "https://remoteok.com/api",
		termsUrl: "https://remoteok.com/api",
		adapter: SOURCE_ADAPTER_KEY.REMOTEOK,
		attribution: "Listing from Remote OK",
		intervalMinutes: 360,
		maxRecords: 100,
		rateLimitPerMinute: 30,
	},
	{
		...DEFAULTS,
		id: SOURCE_ADAPTER_KEY.WEWORKREMOTELY,
		name: "We Work Remotely",
		category: SOURCE_CATEGORY.SPECIALIST_BOARD,
		opportunityTypes: BOTH_TYPES,
		websiteUrl: "https://weworkremotely.com",
		listingUrl: WWR_DEFAULT_FEED,
		termsUrl: "https://weworkremotely.com/remote-job-rss-feed",
		accessMethod: ACCESS_METHOD.RSS,
		adapter: SOURCE_ADAPTER_KEY.WEWORKREMOTELY,
		attribution: "Listing from We Work Remotely",
		intervalMinutes: 120,
		maxPages: 12,
		settings: { [ADAPTER_SETTING.FEEDS]: [WWR_DEFAULT_FEED] },
	},
	{
		...DEFAULTS,
		id: SOURCE_ADAPTER_KEY.HIMALAYAS,
		name: "Himalayas",
		category: SOURCE_CATEGORY.SPECIALIST_BOARD,
		opportunityTypes: BOTH_TYPES,
		websiteUrl: "https://himalayas.app",
		listingUrl: "https://himalayas.app/jobs/api",
		termsUrl: "https://himalayas.app/terms#api",
		adapter: SOURCE_ADAPTER_KEY.HIMALAYAS,
		attribution: "Listing from Himalayas (himalayas.app)",
		intervalMinutes: 720,
		maxPages: 5,
		maxRecords: 100,
		rateLimitPerMinute: 20,
		settings: { [ADAPTER_SETTING.PAGE_SIZE]: 20 },
	},
	{
		...DEFAULTS,
		id: SOURCE_ADAPTER_KEY.JOBICY,
		name: "Jobicy",
		category: SOURCE_CATEGORY.SPECIALIST_BOARD,
		opportunityTypes: BOTH_TYPES,
		websiteUrl: "https://jobicy.com",
		listingUrl: "https://jobicy.com/api/jobs",
		termsUrl: "https://jobicy.com/jobs-rss-feed",
		adapter: SOURCE_ADAPTER_KEY.JOBICY,
		attribution: "Listing from Jobicy (jobicy.com)",
		intervalMinutes: 120,
		maxPages: 2,
		maxRecords: 400,
		settings: { [ADAPTER_SETTING.PAGE_SIZE]: 100 },
	},
	{
		...DEFAULTS,
		id: SOURCE_ADAPTER_KEY.HN_WHOISHIRING,
		name: "Hacker News: Who is hiring?",
		category: SOURCE_CATEGORY.OTHER,
		opportunityTypes: BOTH_TYPES,
		websiteUrl: "https://news.ycombinator.com",
		listingUrl: "https://news.ycombinator.com/submitted?id=whoishiring",
		termsUrl: HN_TERMS_URL,
		adapter: SOURCE_ADAPTER_KEY.HN_WHOISHIRING,
		attribution: "Posted in the Hacker News Who is hiring? thread",
		intervalMinutes: 360,
		maxRecords: 150,
		concurrency: 2,
		rateLimitPerMinute: 60,
		settings: { [ADAPTER_SETTING.MAX_THREAD_AGE_DAYS]: HN_THREAD_AGE_DAYS },
	},
	{
		...DEFAULTS,
		id: SOURCE_ADAPTER_KEY.HN_FREELANCER,
		name: "Hacker News: Freelancer? Seeking freelancer?",
		category: SOURCE_CATEGORY.OTHER,
		opportunityTypes: FREELANCE_ONLY,
		websiteUrl: "https://news.ycombinator.com",
		listingUrl: "https://news.ycombinator.com/submitted?id=whoishiring",
		termsUrl: HN_TERMS_URL,
		adapter: SOURCE_ADAPTER_KEY.HN_FREELANCER,
		attribution:
			"Posted in the Hacker News Freelancer? Seeking freelancer? thread",
		intervalMinutes: 720,
		maxRecords: 150,
		concurrency: 2,
		rateLimitPerMinute: 60,
		settings: { [ADAPTER_SETTING.MAX_THREAD_AGE_DAYS]: HN_THREAD_AGE_DAYS },
	},
	{
		...DEFAULTS,
		id: SOURCE_ADAPTER_KEY.FREELANCER,
		name: "Freelancer",
		category: SOURCE_CATEGORY.FREELANCE_MARKETPLACE,
		opportunityTypes: FREELANCE_ONLY,
		websiteUrl: "https://www.freelancer.com",
		listingUrl: "https://www.freelancer.com/api/projects/0.1/projects/active/",
		termsUrl: "https://www.freelancer.com/about/apiterms",
		adapter: SOURCE_ADAPTER_KEY.FREELANCER,
		attribution: "Project from Freelancer (freelancer.com)",
		enabledByDefault: false,
		intervalMinutes: 60,
		maxPages: 2,
		maxRecords: 100,
		rateLimitPerMinute: 20,
		settings: { [ADAPTER_SETTING.PAGE_SIZE]: 50 },
	},
];
