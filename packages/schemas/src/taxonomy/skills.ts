import { z } from "zod";
import { BUSINESS_SKILL_LABEL } from "./skills-business.ts";
import { TECHNOLOGY_SKILL_LABEL } from "./skills-technology.ts";

export const SKILL_LABEL = {
	...TECHNOLOGY_SKILL_LABEL,
	...BUSINESS_SKILL_LABEL,
} as const;

export type TSkillKey = keyof typeof SKILL_LABEL;

export const SKILL_ALIASES: Readonly<
	Partial<Record<TSkillKey, readonly string[]>>
> = {
	javascript: ["js", "ecmascript", "es6"],
	typescript: ["ts"],
	go: ["golang"],
	csharp: ["c sharp"],
	cpp: ["c plus plus"],
	bash: ["bash", "zsh", "shell scripting"],
	react: ["reactjs", "react.js"],
	next_js: ["nextjs"],
	vue: ["vue", "vuejs"],
	nuxt: ["nuxtjs", "nuxt.js"],
	angular: ["angularjs"],
	node_js: ["node", "nodejs"],
	nestjs: ["nest.js"],
	rails: ["rails", "ror"],
	dotnet: ["dotnet", "asp.net", ".net core"],
	rest_api: ["restful", "rest api"],
	react_native: ["react-native"],
	machine_learning: ["ml"],
	nlp: ["nlp"],
	llm: ["llm", "llms", "gpt", "openai"],
	generative_ai: ["genai", "gen ai"],
	ai_agents: ["agentic", "ai agent", "autonomous agents"],
	rag: ["rag"],
	scikit_learn: ["sklearn"],
	spark: ["spark", "pyspark"],
	kafka: ["kafka"],
	airflow: ["airflow"],
	power_bi: ["powerbi"],
	postgresql: ["postgres"],
	mongodb: ["mongo"],
	gcp: ["gcp", "google cloud platform"],
	azure: ["azure"],
	kubernetes: ["k8s"],
	ci_cd: ["ci/cd", "continuous integration"],
	sre: ["sre"],
	cybersecurity: ["infosec", "information security", "security engineer"],
	web3: ["web3", "crypto"],
	qa_testing: ["qa", "quality assurance"],
	make_com: ["integromat", "make.com"],
	no_code: ["nocode", "low-code", "low code"],
	ui_design: ["ui"],
	ux_design: ["ux", "user experience"],
	adobe_photoshop: ["photoshop"],
	adobe_illustrator: ["illustrator"],
	modeling_3d: ["3d", "blender"],
	seo: ["search engine optimization"],
	sem: ["sem", "ppc"],
	paid_ads: ["google ads", "facebook ads", "meta ads"],
	social_media: ["social media"],
	editing: ["proofreading"],
	customer_support: ["customer service", "help desk", "helpdesk"],
	virtual_assistance: ["virtual assistant"],
};

export const TAG_ONLY_SKILLS: readonly TSkillKey[] = ["go", "c", "r", "rag"];

export const isSkillKey = (value: string): value is TSkillKey =>
	Object.hasOwn(SKILL_LABEL, value);

export const SKILL_CUSTOM_MAX = 40;

export const skillSchema = z
	.string()
	.trim()
	.toLowerCase()
	.min(1)
	.max(SKILL_CUSTOM_MAX);
