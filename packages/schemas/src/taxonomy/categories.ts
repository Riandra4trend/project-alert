import { z } from "zod";

export const OPPORTUNITY_CATEGORY = {
	SOFTWARE_DEVELOPMENT: "software_development",
	DATA_AI: "data_ai",
	DEVOPS_CLOUD: "devops_cloud",
	SECURITY: "security",
	QA_TESTING: "qa_testing",
	DESIGN_CREATIVE: "design_creative",
	PRODUCT_PROJECT: "product_project",
	MARKETING: "marketing",
	SALES_BUSINESS: "sales_business",
	CUSTOMER_SUPPORT: "customer_support",
	WRITING_CONTENT: "writing_content",
	FINANCE_LEGAL: "finance_legal",
	HR_RECRUITING: "hr_recruiting",
	OPERATIONS_ADMIN: "operations_admin",
	EDUCATION: "education",
	HEALTHCARE: "healthcare",
	OTHER: "other",
} as const;

export type TOpportunityCategory =
	(typeof OPPORTUNITY_CATEGORY)[keyof typeof OPPORTUNITY_CATEGORY];

export const opportunityCategorySchema = z.enum(OPPORTUNITY_CATEGORY);

export const INDUSTRY = {
	TECHNOLOGY: "technology",
	FINANCE: "finance",
	HEALTHCARE: "healthcare",
	EDUCATION: "education",
	ECOMMERCE_RETAIL: "ecommerce_retail",
	MEDIA_ENTERTAINMENT: "media_entertainment",
	MARKETING_ADVERTISING: "marketing_advertising",
	CONSULTING: "consulting",
	PUBLIC_SECTOR: "public_sector",
	NONPROFIT: "nonprofit",
	MANUFACTURING: "manufacturing",
	ENERGY: "energy",
	LOGISTICS: "logistics",
	REAL_ESTATE: "real_estate",
	TRAVEL_HOSPITALITY: "travel_hospitality",
	GAMING: "gaming",
	CRYPTO_WEB3: "crypto_web3",
	OTHER: "other",
} as const;

export type TIndustry = (typeof INDUSTRY)[keyof typeof INDUSTRY];

export const industrySchema = z.enum(INDUSTRY);
