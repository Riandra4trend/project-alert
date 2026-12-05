export const PLAYBOOK_LABEL = {
	job: "Jobs",
	freelance_project: "Freelance projects",
	client_lead: "Client leads",
	ai_automation: "AI automation leads",
	partnership: "Partners",
	market_research: "Market research",
	custom: "Custom search",
} as const;

export const PLAYBOOK_DESCRIPTION = {
	job: "Job openings that match your skills, location and the way you want to work",
	freelance_project:
		"Freelance projects that fit your skills and the work you want to take on",
	client_lead:
		"Businesses that look like they need a service you sell, such as a new website or online booking",
	ai_automation:
		"Companies whose hiring and website suggest they could save time with AI automation",
	partnership:
		"Businesses and organizations that could become partners, resellers or suppliers",
	market_research:
		"A segment of businesses in one place or category, with counts and shared traits",
	custom:
		"Any mix of businesses, documents and postings filtered exactly the way you describe",
} as const;

export const MONITOR_FREQUENCY_LABEL = {
	off: "Not monitored",
	daily: "Daily",
	weekly: "Weekly",
} as const;

export const SEARCH_STATUS_LABEL = {
	active: "Active",
	paused: "Paused",
} as const;

export const SEARCH_STATE_LABEL = {
	idle: "Not run yet",
	collecting: "Collecting data",
	ready: "Ready",
	failed: "Failed",
} as const;

export const RESULT_STATUS_LABEL = {
	new: "New",
	shortlisted: "Shortlisted",
	contacted: "Contacted",
	in_progress: "In progress",
	won: "Won",
	lost: "Lost",
	dismissed: "Dismissed",
} as const;

export const RESULT_TIER_LABEL = {
	hot: "Hot",
	warm: "Warm",
	cold: "Cold",
} as const;

export const REASON_KIND_LABEL = {
	keyword: "Keyword match",
	category: "Category match",
	location: "Location match",
	industry: "Industry match",
	skill: "Skill match",
	signal: "Signal",
	corroboration: "Confirmed by several sources",
	enrichment: "Checked in detail",
	freshness: "Recently updated",
	unverified: "Not verified yet",
} as const;

export const NEXT_ACTION_LABEL = {
	offer_website: "Offer to build their first website",
	offer_redesign: "Offer a website redesign",
	offer_mobile_site: "Offer a mobile friendly version of their site",
	offer_online_booking: "Offer to set up online booking",
	offer_online_ordering: "Offer to set up online ordering",
	pitch_support_automation: "Pitch automating customer support",
	pitch_chat_assistant: "Pitch a chat assistant for their website",
	pitch_workflow_automation: "Pitch automating repetitive work",
	propose_partnership: "Propose a partnership",
	call_business: "Call the business",
	email_business: "Email the business",
	visit_website: "Visit their website",
	review_postings: "Review their open postings",
	apply_now: "Apply now",
	tailor_application: "Tailor your application",
	send_proposal: "Send a proposal",
	read_document: "Read the document",
	add_to_segment: "Add to your market segment list",
	verify_details: "Verify the details before reaching out",
} as const;

export const NEXT_ACTION_DETAIL = {
	offer_website:
		"No website was found, so a first website is an easy offer to make",
	offer_redesign:
		"Their website looks outdated, which makes a redesign a natural offer",
	offer_mobile_site:
		"Their website does not work well on phones, where most visitors arrive",
	offer_online_booking:
		"Customers cannot book online today, which costs them appointments",
	offer_online_ordering:
		"Customers cannot order online today, which costs them sales",
	pitch_support_automation:
		"They are hiring for repetitive support roles that automation can take over",
	pitch_chat_assistant:
		"Their website has no live chat, so visitors with questions go unanswered",
	pitch_workflow_automation:
		"They are hiring for repetitive roles that a workflow could handle",
	propose_partnership: "Their profile fits the kind of partner you described",
	call_business:
		"A phone number is listed, which is the fastest way to reach them",
	email_business: "An email address is listed, so you can reach out in writing",
	visit_website: "Their website shows what they do and who to contact",
	review_postings: "Their open postings show what they need right now",
	apply_now: "The posting is recent and matches what you are looking for",
	tailor_application: "The posting asks for skills you have, so highlight them",
	send_proposal:
		"The project matches your skills, so a tailored proposal stands a good chance",
	read_document:
		"The document matches your search and may hold the details you need",
	add_to_segment: "It matches the segment you are researching",
	verify_details: "Some key facts are not verified yet, so check them first",
} as const;

export const SIGNAL_OPERATOR_LABEL = {
	eq: "is",
	neq: "is not",
	in: "is one of",
	gte: "is at least",
	lte: "is at most",
	exists: "is known",
	missing: "is missing",
} as const;

export const SIGNAL_MODE_LABEL = {
	require: "Must have",
	prefer: "Nice to have",
	exclude: "Must not have",
} as const;

export const UNDERSTOOD_KIND_LABEL = {
	playbook: "Looking for",
	subject: "Kind",
	category: "Category",
	location: "Location",
	keyword: "Keyword",
	excluded: "Excluding",
	signal: "Signal",
	skill: "Skill",
	industry: "Industry",
} as const;

export const INTERPRET_ENGINE_LABEL = {
	rules: "Built-in rules",
	model: "Language model",
} as const;

export const RESULT_SORT_LABEL = {
	score: "Best match",
	newest: "Newest",
	updated: "Recently updated",
} as const;
