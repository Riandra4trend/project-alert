export const ENTITY_KIND_LABEL = {
	organization: "Business",
	document: "Document",
} as const;

export const SUBJECT_KIND_LABEL = {
	organization: "Businesses",
	document: "Documents",
	posting: "Job and project postings",
} as const;

export const IDENTIFIER_SCHEME_LABEL = {
	domain: "Domain",
	url: "Web address",
	osm: "Map record",
	maps_place: "Places listing",
	ats_board: "Job board",
	registry: "Registry number",
	org_name: "Organization name",
	name_locality: "Name and locality",
} as const;

export const SIGNAL_LABEL = {
	"website.status": "Website",
	"website.https": "Secure connection (HTTPS)",
	"website.mobile_friendly": "Mobile friendly",
	"website.platform": "Website platform",
	"website.copyright_year": "Copyright year on website",
	"website.online_booking": "Online booking",
	"website.online_ordering": "Online ordering",
	"website.contact_form": "Contact form",
	"website.live_chat": "Live chat",
	"website.page_weight_kb": "Home page size (KB)",
	"website.ai_mentions": "Mentions AI on website",
	"website.careers_page": "Careers page",
	"contact.phone": "Phone number listed",
	"contact.email": "Email address listed",
	"place.opening_hours": "Opening hours listed",
	"hiring.open_roles": "Open roles",
	"hiring.repetitive_roles": "Open roles in repetitive work",
	"hiring.ai_roles": "Open roles in AI",
	"hiring.categories": "Hiring for",
	"document.type": "Document type",
	"posting.age_days": "Days since posted",
	"posting.compensation_known": "Pay stated",
	"posting.remote": "Remote",
	"posting.deadline_days": "Days until deadline",
} as const;

export const WEBSITE_STATUS_LABEL = {
	none: "No website found",
	social_only: "Only a social media page",
	unreachable: "Website unreachable",
	outdated: "Outdated website",
	basic: "Basic website",
	modern: "Modern website",
} as const;

export const WEBSITE_PLATFORM_LABEL = {
	wordpress: "WordPress",
	wix: "Wix",
	squarespace: "Squarespace",
	shopify: "Shopify",
	webflow: "Webflow",
	other: "Other platform",
} as const;

export const DOCUMENT_TYPE_LABEL = {
	tender: "Tender",
	grant: "Grant",
	news: "News",
	directory: "Directory",
	article: "Article",
	other: "Other document",
} as const;

export const ATS_PROVIDER_LABEL = {
	greenhouse: "Greenhouse",
	lever: "Lever",
	ashby: "Ashby",
} as const;

export const ENTITY_MODERATION_LABEL = {
	hide: "Hide",
	unhide: "Unhide",
} as const;

export const SIGNAL_BOOLEAN_LABEL = {
	TRUE: "Yes",
	FALSE: "No",
} as const;

export const SIGNAL_UNKNOWN = "Not verified yet";
