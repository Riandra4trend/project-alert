import { nullable } from "#/source/infrastructure/adapters/schema-fields.ts";
import { Schema } from "effect";

const Amount = nullable(Schema.Number);
const Text = nullable(Schema.String);

const FreelancerJob = Schema.Struct({
	name: Schema.String,
	category: nullable(Schema.Struct({ name: Text })),
});

export const FreelancerProject = Schema.Struct({
	id: Schema.Number,
	title: Schema.String,
	seo_url: Schema.String,
	type: Text,
	description: Text,
	preview_description: Text,
	budget: nullable(Schema.Struct({ minimum: Amount, maximum: Amount })),
	currency: nullable(Schema.Struct({ code: Text })),
	hourly_project_info: nullable(
		Schema.Struct({
			commitment: nullable(Schema.Struct({ hours: Amount, interval: Text })),
		}),
	),
	jobs: nullable(Schema.Array(FreelancerJob)),
	bid_stats: nullable(Schema.Struct({ bid_count: Amount })),
	time_submitted: Amount,
	submitdate: Amount,
	language: Text,
	local: nullable(Schema.Boolean),
	deleted: nullable(Schema.Boolean),
	nonpublic: nullable(Schema.Boolean),
});

export type TFreelancerProject = typeof FreelancerProject.Type;

export const FreelancerPage = Schema.Struct({
	result: Schema.Struct({
		projects: Schema.Array(Schema.Unknown),
		total_count: Amount,
	}),
});
