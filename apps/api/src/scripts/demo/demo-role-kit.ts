export const DEMO_DUTY_GROUP = {
	ENGINEERING: "engineering",
	DATA: "data",
	INFRASTRUCTURE: "infrastructure",
	DESIGN: "design",
	PRODUCT: "product",
	CONTENT: "content",
	MARKETING: "marketing",
	SALES: "sales",
	SUPPORT: "support",
	FINANCE: "finance",
	PEOPLE: "people",
} as const;

export type TDemoDutyGroup =
	(typeof DEMO_DUTY_GROUP)[keyof typeof DEMO_DUTY_GROUP];

export type TDemoRole = {
	title: string;
	skills: readonly string[];
	focus: string;
	group: TDemoDutyGroup;
	salaryThousands: readonly [number, number];
};

export const DEMO_DUTIES: Readonly<Record<TDemoDutyGroup, readonly string[]>> =
	{
		[DEMO_DUTY_GROUP.ENGINEERING]: [
			"Design, build and ship features end to end",
			"Review code and help teammates grow",
			"Improve performance, reliability and observability",
		],
		[DEMO_DUTY_GROUP.DATA]: [
			"Model and document the datasets the business relies on",
			"Answer product and revenue questions with data",
			"Keep pipelines tested, monitored and on time",
		],
		[DEMO_DUTY_GROUP.INFRASTRUCTURE]: [
			"Automate infrastructure as code and review every change",
			"Lead incident response and write blameless postmortems",
			"Keep cost, security and capacity under control",
		],
		[DEMO_DUTY_GROUP.DESIGN]: [
			"Run discovery with customers and product partners",
			"Turn insights into flows, prototypes and polished screens",
			"Grow and maintain the design system",
		],
		[DEMO_DUTY_GROUP.PRODUCT]: [
			"Own the roadmap for your product area",
			"Write clear specs with design and engineering",
			"Measure outcomes and decide what to build next",
		],
		[DEMO_DUTY_GROUP.CONTENT]: [
			"Plan and write guides, tutorials and reference pages",
			"Work with engineers to keep the docs accurate",
			"Edit and review contributions from the team",
		],
		[DEMO_DUTY_GROUP.MARKETING]: [
			"Plan campaigns across organic and paid channels",
			"Run experiments and report on what moved the numbers",
			"Work with sales and product on launches",
		],
		[DEMO_DUTY_GROUP.SALES]: [
			"Run discovery calls and product demos",
			"Manage deals from first call to signed contract",
			"Share customer feedback with product and marketing",
		],
		[DEMO_DUTY_GROUP.SUPPORT]: [
			"Answer customer questions by email and chat",
			"Write help centre articles for common questions",
			"Spot trends and report bugs to the product team",
		],
		[DEMO_DUTY_GROUP.FINANCE]: [
			"Build monthly forecasts and variance reports",
			"Partner with team leads on budgets",
			"Improve reporting and the month-end close",
		],
		[DEMO_DUTY_GROUP.PEOPLE]: [
			"Run full-cycle hiring for open roles",
			"Partner with hiring managers on interview plans",
			"Keep candidates informed at every step",
		],
	};
