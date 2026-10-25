import { A } from "@mobily/ts-belt";
import { OPPORTUNITY_CATEGORY, type TOpportunityCategory } from "@app/schemas";

type TCategoryRule = readonly [TOpportunityCategory, RegExp];

const CATEGORY_RULES: readonly TCategoryRule[] = [
	[
		OPPORTUNITY_CATEGORY.SECURITY,
		/\b(security|cyber\w*|infosec|penetration|pentest\w*|soc analyst)\b/i,
	],
	[
		OPPORTUNITY_CATEGORY.DATA_AI,
		/\b(data (scientist|science|engineer\w*|analyst|analytics)|machine learning|ml|ai|artificial intelligence|llm\w*|deep learning|analytics|business intelligence|bi analyst)\b/i,
	],
	[
		OPPORTUNITY_CATEGORY.DEVOPS_CLOUD,
		/\b(devops|devsecops|sre|site reliability|cloud|infrastructure|platform engineer\w*|sys ?admin\w*|system administrator|kubernetes|network engineer)\b/i,
	],
	[
		OPPORTUNITY_CATEGORY.QA_TESTING,
		/\b(qa|quality assurance|tester|testing|sdet|test automation|test engineer)\b/i,
	],
	[
		OPPORTUNITY_CATEGORY.SOFTWARE_DEVELOPMENT,
		/\b(engineer\w*|developer|programm\w*|software|front-?end|back-?end|full-?stack|mobile|ios|android|web dev\w*|coder|architect)\b/i,
	],
	[
		OPPORTUNITY_CATEGORY.DESIGN_CREATIVE,
		/\b(design\w*|ux|ui|illustrat\w*|video\w*|animat\w*|creative|graphic\w*|photograph\w*|art director)\b/i,
	],
	[
		OPPORTUNITY_CATEGORY.PRODUCT_PROJECT,
		/\b(product (manager|owner|lead|management)|project (manager|coordinator|management)|program manager|scrum master|delivery manager|product)\b/i,
	],
	[
		OPPORTUNITY_CATEGORY.MARKETING,
		/\b(marketing|seo|sem|growth|social media|brand\w*|content strateg\w*|ppc|demand generation|communications)\b/i,
	],
	[
		OPPORTUNITY_CATEGORY.SALES_BUSINESS,
		/\b(sales|account executive|business development|account manager|sdr|bdr|partnerships?|revenue)\b/i,
	],
	[
		OPPORTUNITY_CATEGORY.CUSTOMER_SUPPORT,
		/\b(support|customer service|customer success|customer experience|help ?desk|call center)\b/i,
	],
	[
		OPPORTUNITY_CATEGORY.WRITING_CONTENT,
		/\b(writer|writing|copywrit\w*|editor|editing|content|translat\w*|journalis\w*|proofread\w*)\b/i,
	],
	[
		OPPORTUNITY_CATEGORY.FINANCE_LEGAL,
		/\b(financ\w*|accountant|accounting|bookkeep\w*|legal|lawyer|attorney|counsel|paralegal|tax|controller|payroll|audit\w*|compliance)\b/i,
	],
	[
		OPPORTUNITY_CATEGORY.HR_RECRUITING,
		/\b(recruit\w*|talent|hr|human resources|people (partner|operations)|sourcer)\b/i,
	],
	[
		OPPORTUNITY_CATEGORY.HEALTHCARE,
		/\b(nurse|nursing|medical|clinical|clinician|health\w*|physician|therap\w*|pharm\w*|dental|rn|np|doctor)\b/i,
	],
	[
		OPPORTUNITY_CATEGORY.EDUCATION,
		/\b(teacher|teaching|tutor\w*|instructor|education\w*|curriculum|lecturer|professor|trainer)\b/i,
	],
	[
		OPPORTUNITY_CATEGORY.OPERATIONS_ADMIN,
		/\b(operations|admin\w*|assistant|office manager|coordinator|data entry|logistics|procurement)\b/i,
	],
];

const categoryOf = (text: string): TOpportunityCategory | null =>
	A.find(CATEGORY_RULES, ([, pattern]): boolean => pattern.test(text))?.[0] ??
	null;

export const deriveCategory = (
	title: string,
	hints: readonly string[],
): TOpportunityCategory | null =>
	categoryOf(title) ??
	A.reduce(
		hints,
		null as TOpportunityCategory | null,
		(found, hint): TOpportunityCategory | null => found ?? categoryOf(hint),
	);
