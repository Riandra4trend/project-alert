export type TLandingEntry = {
	readonly title: string;
	readonly body: string;
};

export type TLandingStackGroup = {
	readonly title: string;
	readonly items: readonly string[];
};

export const LANDING_FEATURES: readonly TLandingEntry[] = [
	{
		title: "Jobs and projects, kept apart",
		body: "Full-time, part-time and contract roles sit in Jobs; fixed-price, hourly and independent engagements sit in Freelance projects. Browse either one or both together.",
	},
	{
		title: "Matches that explain themselves",
		body: "Each match shows its score and the reasons behind it: the skills you share, your keywords, seniority, location and pay. Skills you lack are listed too.",
	},
	{
		title: "Must-haves are never traded away",
		body: "Countries you can work from, remote only, contract types and minimum pay are hard filters. An opportunity that breaks one never reaches you, however good the rest looks.",
	},
	{
		title: "Alerts on your schedule",
		body: "Subscribers choose instant alerts, a daily digest or a weekly digest by email, and never get the same opportunity twice.",
	},
	{
		title: "Fresh, honest listings",
		body: "Every opportunity shows when it was published and when it was last seen. Duplicates posted on several boards are grouped and keep every original link.",
	},
	{
		title: "Apply where it was posted",
		body: "Project Alert is not the hiring company. Each listing links to the original posting, so you apply on the source with its own terms.",
	},
];

export const LANDING_STACK: readonly TLandingStackGroup[] = [
	{
		title: "Remote job boards",
		items: ["Remote OK", "We Work Remotely", "Himalayas", "Jobicy"],
	},
	{
		title: "International boards",
		items: ["Arbeitnow", "Hacker News: Who is hiring?"],
	},
	{
		title: "Freelance and contract work",
		items: [
			"Contractor and freelance roles from the boards above",
			"Hacker News freelancer threads",
		],
	},
	{
		title: "How they are reached",
		items: ["Official APIs", "Public RSS feeds", "robots.txt respected"],
	},
];

export const LANDING_STEPS: readonly TLandingEntry[] = [
	{
		title: "Create a free account",
		body: "Browse every collected job and freelance project, search and filter them, and save the ones you like.",
	},
	{
		title: "Describe what you do",
		body: "Add your skills, the roles you want, where you can work and the pay you need. Must-haves and nice-to-haves are kept separate.",
	},
	{
		title: "Get matched and alerted",
		body: "On a paid plan, new opportunities are scored against your profile as they arrive, and the relevant ones reach your inbox.",
	},
];

export const LANDING_FAQ: readonly TLandingEntry[] = [
	{
		title: "What is free?",
		body: "Browsing, search, filters and a few saved opportunities. Free accounts see new listings after a short delay; paid plans see them immediately and receive alerts.",
	},
	{
		title: "Where do the listings come from?",
		body: "From public job boards and feeds that allow automated access through an official API or feed, within the limits each source publishes. Every listing names its source and links to the original.",
	},
	{
		title: "Can I apply through Project Alert?",
		body: "No. Applications and proposals go through the original site, which stays the place where the client or employer hires.",
	},
	{
		title: "Which countries does it cover?",
		body: "The current sources publish roles across the United States, the United Kingdom and Europe, plus remote roles open worldwide. Canada, Australia and Singapore are covered mainly through remote roles open to them today. When a listing restricts who can apply, the restriction is shown and used as a hard filter.",
	},
];
