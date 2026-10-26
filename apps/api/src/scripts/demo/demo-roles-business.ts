import {
	DEMO_DUTY_GROUP,
	type TDemoRole,
} from "#/scripts/demo/demo-role-kit.ts";

export const DEMO_BUSINESS_ROLES: readonly TDemoRole[] = [
	{
		title: "Product Designer",
		skills: ["Figma", "UX design", "UI design", "Product design"],
		focus: "design end-to-end experiences for our core product",
		group: DEMO_DUTY_GROUP.DESIGN,
		salaryThousands: [100, 135],
	},
	{
		title: "UX Researcher",
		skills: ["UX design", "Research", "Figma"],
		focus: "plan and run the research that shapes our roadmap",
		group: DEMO_DUTY_GROUP.DESIGN,
		salaryThousands: [95, 125],
	},
	{
		title: "Product Manager",
		skills: ["Product management", "Agile", "SQL"],
		focus: "lead discovery and delivery for one of our product areas",
		group: DEMO_DUTY_GROUP.PRODUCT,
		salaryThousands: [120, 155],
	},
	{
		title: "Technical Writer",
		skills: ["Technical writing", "REST APIs"],
		focus: "write the guides and API references developers rely on",
		group: DEMO_DUTY_GROUP.CONTENT,
		salaryThousands: [80, 105],
	},
	{
		title: "Growth Marketing Manager",
		skills: [
			"Growth marketing",
			"SEO",
			"Marketing analytics",
			"Email marketing",
		],
		focus: "grow acquisition and activation across paid and organic channels",
		group: DEMO_DUTY_GROUP.MARKETING,
		salaryThousands: [95, 125],
	},
	{
		title: "Content Marketing Manager",
		skills: ["Content marketing", "SEO", "Copywriting"],
		focus: "run the editorial calendar and grow organic traffic",
		group: DEMO_DUTY_GROUP.MARKETING,
		salaryThousands: [80, 110],
	},
	{
		title: "Account Executive",
		skills: ["Sales", "Salesforce", "Business development"],
		focus: "win and grow mid-market accounts",
		group: DEMO_DUTY_GROUP.SALES,
		salaryThousands: [70, 95],
	},
	{
		title: "Customer Support Specialist",
		skills: ["Customer support", "Excel"],
		focus: "help customers by email and chat and turn feedback into fixes",
		group: DEMO_DUTY_GROUP.SUPPORT,
		salaryThousands: [45, 60],
	},
	{
		title: "Customer Success Manager",
		skills: ["Customer success", "HubSpot", "Account management"],
		focus: "onboard and grow a portfolio of business customers",
		group: DEMO_DUTY_GROUP.SUPPORT,
		salaryThousands: [70, 95],
	},
	{
		title: "Financial Analyst",
		skills: ["Financial analysis", "Financial modeling", "Excel"],
		focus: "build the models behind planning and forecasting",
		group: DEMO_DUTY_GROUP.FINANCE,
		salaryThousands: [85, 115],
	},
	{
		title: "Technical Recruiter",
		skills: ["Recruiting", "Human resources"],
		focus: "hire engineers and designers across time zones",
		group: DEMO_DUTY_GROUP.PEOPLE,
		salaryThousands: [70, 95],
	},
];
