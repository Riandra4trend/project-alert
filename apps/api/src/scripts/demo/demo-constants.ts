export const DEMO_SEED = 20_261_026;

export const DEMO_EMAIL_DOMAIN = "demo.test";

export const DEMO_EMAIL_SUFFIX = `@${DEMO_EMAIL_DOMAIN}`;

export const DEMO_SOURCE_ID = {
	CAREERS: "demo-careers-hub",
	REMOTE: "demo-remote-collective",
	GIGS: "demo-gig-market",
} as const;

export type TDemoSourceId =
	(typeof DEMO_SOURCE_ID)[keyof typeof DEMO_SOURCE_ID];

export const DEMO_SOURCE_IDS: readonly TDemoSourceId[] = [
	DEMO_SOURCE_ID.CAREERS,
	DEMO_SOURCE_ID.REMOTE,
	DEMO_SOURCE_ID.GIGS,
];

export const DEMO_SOURCE_HOST: Readonly<Record<TDemoSourceId, string>> = {
	[DEMO_SOURCE_ID.CAREERS]: "https://careers.example.com",
	[DEMO_SOURCE_ID.REMOTE]: "https://remote.example.org",
	[DEMO_SOURCE_ID.GIGS]: "https://gigs.example.net",
};

export const DEMO_MS = {
	MINUTE: 60_000,
	HOUR: 3_600_000,
	DAY: 86_400_000,
} as const;

export const DEMO_VOLUME = {
	CAREERS_JOBS: 95,
	REMOTE_JOBS: 55,
	REMOTE_PROJECTS: 25,
	GIG_PROJECTS: 65,
	FRESH_SHARE: 0.15,
	WEEK_SHARE: 0.35,
	MISSING_PAY_SHARE: 0.2,
	DEADLINE_SHARE: 0.3,
	ANONYMOUS_CLIENT_SHARE: 0.25,
} as const;

export const DEMO_EXTERNAL_PREFIX = {
	JOB: "job-",
	PROJECT: "project-",
	TARGET: "target-",
	TWIN: "twin-",
	ARRIVAL: "arrival-",
} as const;

export const DEMO_PATH = {
	JOBS: "jobs",
	PROJECTS: "projects",
	APPLY: "/apply",
} as const;

export const DEMO_REFERENCE_PREFIX = "demo-";

export const DEMO_BATCH_KEY = "demo-arrivals";

export const DEMO_MESSAGE_ID_HOST = "mail.demo.test";

export const DEMO_SOURCE_METADATA: Readonly<Record<string, unknown>> = {
	sample: true,
};

export const DEMO_COMMAND = {
	SEED: "seed",
	ARRIVALS: "arrivals",
	RESET: "reset",
} as const;

export type TDemoCommand = (typeof DEMO_COMMAND)[keyof typeof DEMO_COMMAND];

export const DEMO_MODERATION = {
	NONE: "none",
	HIDE: "hide",
	CLOSE: "close",
} as const;

export type TDemoModeration =
	(typeof DEMO_MODERATION)[keyof typeof DEMO_MODERATION];
