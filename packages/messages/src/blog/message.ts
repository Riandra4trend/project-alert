export const BLOG_MESSAGE = {
	NAV_BLOG: "Blog",
	INDEX_TITLE: "Blog",
	INDEX_EYEBROW: "Guides",
	INDEX_HEADING: "Finding work with Project Alert",
	INDEX_DESCRIPTION:
		"How Project Alert collects, checks and matches jobs and freelance projects, and how to get more out of it.",
	EMPTY: "No articles yet.",
	TAGGED: "Articles tagged",
	ALL_ARTICLES: "All articles",
	PUBLISHED: "Published",
	UPDATED: "Updated",
	TAGS: "Tags",
	RSS: "RSS",
	RSS_TITLE: "Project Alert blog",
} as const;

export const BLOG_TAG_LABEL: Readonly<Record<string, string>> = {
	"getting-started": "Getting started",
	modules: "Modules",
	deployment: "Deployment",
	testing: "Testing",
	operations: "Operations",
};
