export const OPPORTUNITY_TYPE_LABEL = {
	job: "Job",
	freelance_project: "Freelance project",
} as const;

export const OPPORTUNITY_TYPE_PLURAL_LABEL = {
	job: "Jobs",
	freelance_project: "Freelance projects",
} as const;

export const REMOTE_TYPE_LABEL = {
	remote: "Remote",
	hybrid: "Hybrid",
	onsite: "On-site",
	unknown: "Not specified",
} as const;

export const SENIORITY_LABEL = {
	intern: "Intern",
	junior: "Junior",
	mid: "Mid-level",
	senior: "Senior",
	lead: "Lead or principal",
	executive: "Executive",
	unknown: "Not specified",
} as const;

export const EMPLOYMENT_TYPE_LABEL = {
	full_time: "Full-time",
	part_time: "Part-time",
	contract: "Contract",
	temporary: "Temporary",
	internship: "Internship",
	unknown: "Not specified",
} as const;

export const PRICING_MODEL_LABEL = {
	fixed: "Fixed price",
	hourly: "Hourly",
	unknown: "Not specified",
} as const;

export const COMPENSATION_PERIOD_LABEL = {
	hour: "per hour",
	day: "per day",
	week: "per week",
	month: "per month",
	year: "per year",
	project: "per project",
	unknown: "",
} as const;

export const OPPORTUNITY_STATUS_LABEL = {
	active: "Active",
	expired: "Expired",
	closed: "Closed",
	unknown: "Unknown",
} as const;

export const DATA_QUALITY_LABEL = {
	complete: "Complete",
	partial: "Partial",
	suspect: "Needs review",
} as const;

export const FRESHNESS_LABEL = {
	new: "New",
	recent: "This week",
	older: "Older",
	unknown: "Date unknown",
} as const;

export const ELIGIBILITY_SCOPE_LABEL = {
	worldwide: "Open worldwide",
	restricted: "Location restricted",
	unknown: "Eligibility not stated",
} as const;

export const CATEGORY_LABEL = {
	software_development: "Software development",
	data_ai: "Data and AI",
	devops_cloud: "DevOps and cloud",
	security: "Security",
	qa_testing: "QA and testing",
	design_creative: "Design and creative",
	product_project: "Product and project management",
	marketing: "Marketing",
	sales_business: "Sales and business development",
	customer_support: "Customer support",
	writing_content: "Writing and content",
	finance_legal: "Finance and legal",
	hr_recruiting: "HR and recruiting",
	operations_admin: "Operations and admin",
	education: "Education",
	healthcare: "Healthcare",
	other: "Other",
} as const;

export const INDUSTRY_LABEL = {
	technology: "Technology",
	finance: "Finance",
	healthcare: "Healthcare",
	education: "Education",
	ecommerce_retail: "E-commerce and retail",
	media_entertainment: "Media and entertainment",
	marketing_advertising: "Marketing and advertising",
	consulting: "Consulting",
	public_sector: "Public sector",
	nonprofit: "Nonprofit",
	manufacturing: "Manufacturing",
	energy: "Energy",
	logistics: "Logistics",
	real_estate: "Real estate",
	travel_hospitality: "Travel and hospitality",
	gaming: "Gaming",
	crypto_web3: "Crypto and Web3",
	other: "Other",
} as const;

export const REGION_LABEL = {
	worldwide: "Worldwide",
	europe: "Europe",
	eu: "European Union",
	north_america: "North America",
	latin_america: "Latin America",
	americas: "Americas",
	apac: "Asia Pacific",
	asia: "Asia",
	oceania: "Oceania",
	emea: "EMEA",
	middle_east: "Middle East",
	africa: "Africa",
} as const;

export const ALERT_FREQUENCY_LABEL = {
	instant: "Instant",
	daily: "Daily digest",
	weekly: "Weekly digest",
} as const;
