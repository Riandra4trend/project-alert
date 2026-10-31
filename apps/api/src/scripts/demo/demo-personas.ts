import type { TDemoPersona } from "#/scripts/demo/demo-persona-kit.ts";
import { DEMO_OTHER_PERSONAS } from "#/scripts/demo/demo-personas-other.ts";
import { DEMO_PAYING_PERSONAS } from "#/scripts/demo/demo-personas-paying.ts";

export const DEMO_PERSONAS: readonly TDemoPersona[] = [
	...DEMO_PAYING_PERSONAS,
	...DEMO_OTHER_PERSONAS,
];
