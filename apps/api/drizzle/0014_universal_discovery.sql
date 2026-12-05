CREATE TABLE "collection_query" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source_id" text NOT NULL,
	"fingerprint" text NOT NULL,
	"params" jsonb NOT NULL,
	"status" text DEFAULT 'queued' NOT NULL,
	"run_id" uuid,
	"request_count" integer DEFAULT 1 NOT NULL,
	"result_count" integer DEFAULT 0 NOT NULL,
	"last_requested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"collected_at" timestamp with time zone,
	"fresh_until" timestamp with time zone,
	"error_message" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "collection_query_fingerprint_unique" UNIQUE("fingerprint")
);
--> statement-breakpoint
CREATE TABLE "discovery_result" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"search_id" uuid NOT NULL,
	"user_id" text NOT NULL,
	"subject_kind" text NOT NULL,
	"entity_id" uuid,
	"opportunity_id" uuid,
	"score" integer NOT NULL,
	"tier" text NOT NULL,
	"reasons" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"actions" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"status" text DEFAULT 'new' NOT NULL,
	"notes" text,
	"scoring_version" integer NOT NULL,
	"first_found_at" timestamp with time zone DEFAULT now() NOT NULL,
	"scored_at" timestamp with time zone DEFAULT now() NOT NULL,
	"status_changed_at" timestamp with time zone,
	"seen_at" timestamp with time zone,
	"alerted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "discovery_search" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"name" text NOT NULL,
	"playbook" text NOT NULL,
	"instruction" text,
	"criteria" jsonb NOT NULL,
	"monitor" text DEFAULT 'off' NOT NULL,
	"alerts_enabled" boolean DEFAULT false NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"state" text DEFAULT 'idle' NOT NULL,
	"last_run_at" timestamp with time zone,
	"next_run_at" timestamp with time zone,
	"evaluated_at" timestamp with time zone,
	"last_alerted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "discovery_search_query" (
	"search_id" uuid NOT NULL,
	"query_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "discovery_search_query_search_id_query_id_pk" PRIMARY KEY("search_id","query_id")
);
--> statement-breakpoint
CREATE TABLE "entity" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" text NOT NULL,
	"name" text NOT NULL,
	"name_normalized" text NOT NULL,
	"summary" text,
	"description_text" text DEFAULT '' NOT NULL,
	"website_url" text,
	"domain" text,
	"phone" text,
	"email" text,
	"address" text,
	"locality" text,
	"region" text,
	"postal_code" text,
	"country" text,
	"latitude" double precision,
	"longitude" double precision,
	"categories" text[] DEFAULT '{}'::text[] NOT NULL,
	"industry" text,
	"signals" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"source_ids" text[] DEFAULT '{}'::text[] NOT NULL,
	"observation_count" integer DEFAULT 0 NOT NULL,
	"first_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"enriched_at" timestamp with time zone,
	"merged_into_id" uuid,
	"hidden_at" timestamp with time zone,
	"search_vector" "tsvector" GENERATED ALWAYS AS (setweight(to_tsvector('english', coalesce("name", '')), 'A') || setweight(to_tsvector('english', left(coalesce("description_text", ''), 20000)), 'C')) STORED,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "entity_identifier" (
	"entity_id" uuid NOT NULL,
	"scheme" text NOT NULL,
	"value" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "entity_identifier_scheme_value_pk" PRIMARY KEY("scheme","value")
);
--> statement-breakpoint
CREATE TABLE "entity_observation" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_id" uuid NOT NULL,
	"source_id" text NOT NULL,
	"source_record_id" text NOT NULL,
	"url" text,
	"attributes" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"signals" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"content_hash" text NOT NULL,
	"first_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "opportunity" ADD COLUMN "organization_entity_id" uuid;--> statement-breakpoint
ALTER TABLE "opportunity" ADD COLUMN "organization_linked_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "source" ADD COLUMN "capabilities" jsonb DEFAULT '{"mode":"schedule","produces":["posting"],"queryParams":[],"freshnessHours":24,"retentionDays":null}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "collection_query" ADD CONSTRAINT "collection_query_source_id_source_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."source"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collection_query" ADD CONSTRAINT "collection_query_run_id_source_run_id_fk" FOREIGN KEY ("run_id") REFERENCES "public"."source_run"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "discovery_result" ADD CONSTRAINT "discovery_result_search_id_discovery_search_id_fk" FOREIGN KEY ("search_id") REFERENCES "public"."discovery_search"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "discovery_result" ADD CONSTRAINT "discovery_result_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "discovery_result" ADD CONSTRAINT "discovery_result_entity_id_entity_id_fk" FOREIGN KEY ("entity_id") REFERENCES "public"."entity"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "discovery_result" ADD CONSTRAINT "discovery_result_opportunity_id_opportunity_id_fk" FOREIGN KEY ("opportunity_id") REFERENCES "public"."opportunity"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "discovery_search" ADD CONSTRAINT "discovery_search_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "discovery_search_query" ADD CONSTRAINT "discovery_search_query_search_id_discovery_search_id_fk" FOREIGN KEY ("search_id") REFERENCES "public"."discovery_search"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "discovery_search_query" ADD CONSTRAINT "discovery_search_query_query_id_collection_query_id_fk" FOREIGN KEY ("query_id") REFERENCES "public"."collection_query"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "entity" ADD CONSTRAINT "entity_merged_into_id_entity_id_fk" FOREIGN KEY ("merged_into_id") REFERENCES "public"."entity"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "entity_identifier" ADD CONSTRAINT "entity_identifier_entity_id_entity_id_fk" FOREIGN KEY ("entity_id") REFERENCES "public"."entity"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "entity_observation" ADD CONSTRAINT "entity_observation_entity_id_entity_id_fk" FOREIGN KEY ("entity_id") REFERENCES "public"."entity"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "entity_observation" ADD CONSTRAINT "entity_observation_source_id_source_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."source"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "collection_query_status_updated_at_idx" ON "collection_query" USING btree ("status","updated_at");--> statement-breakpoint
CREATE INDEX "collection_query_source_id_idx" ON "collection_query" USING btree ("source_id");--> statement-breakpoint
CREATE UNIQUE INDEX "discovery_result_search_id_entity_id_idx" ON "discovery_result" USING btree ("search_id","entity_id");--> statement-breakpoint
CREATE UNIQUE INDEX "discovery_result_search_id_opportunity_id_idx" ON "discovery_result" USING btree ("search_id","opportunity_id");--> statement-breakpoint
CREATE INDEX "discovery_result_user_id_status_score_idx" ON "discovery_result" USING btree ("user_id","status","score");--> statement-breakpoint
CREATE INDEX "discovery_result_search_id_score_idx" ON "discovery_result" USING btree ("search_id","score");--> statement-breakpoint
CREATE INDEX "discovery_result_entity_id_idx" ON "discovery_result" USING btree ("entity_id");--> statement-breakpoint
CREATE INDEX "discovery_result_opportunity_id_idx" ON "discovery_result" USING btree ("opportunity_id");--> statement-breakpoint
CREATE INDEX "discovery_search_user_id_idx" ON "discovery_search" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "discovery_search_status_monitor_next_run_at_idx" ON "discovery_search" USING btree ("status","monitor","next_run_at");--> statement-breakpoint
CREATE INDEX "discovery_search_query_query_id_idx" ON "discovery_search_query" USING btree ("query_id");--> statement-breakpoint
CREATE INDEX "entity_kind_updated_at_idx" ON "entity" USING btree ("kind","updated_at");--> statement-breakpoint
CREATE INDEX "entity_domain_idx" ON "entity" USING btree ("domain");--> statement-breakpoint
CREATE INDEX "entity_name_normalized_idx" ON "entity" USING btree ("name_normalized");--> statement-breakpoint
CREATE INDEX "entity_country_locality_idx" ON "entity" USING btree ("country","locality");--> statement-breakpoint
CREATE INDEX "entity_categories_idx" ON "entity" USING gin ("categories");--> statement-breakpoint
CREATE INDEX "entity_search_vector_idx" ON "entity" USING gin ("search_vector");--> statement-breakpoint
CREATE INDEX "entity_merged_into_id_idx" ON "entity" USING btree ("merged_into_id");--> statement-breakpoint
CREATE INDEX "entity_latitude_longitude_idx" ON "entity" USING btree ("latitude","longitude");--> statement-breakpoint
CREATE INDEX "entity_identifier_entity_id_idx" ON "entity_identifier" USING btree ("entity_id");--> statement-breakpoint
CREATE UNIQUE INDEX "entity_observation_source_id_source_record_id_idx" ON "entity_observation" USING btree ("source_id","source_record_id");--> statement-breakpoint
CREATE INDEX "entity_observation_entity_id_idx" ON "entity_observation" USING btree ("entity_id");--> statement-breakpoint
CREATE INDEX "entity_observation_expires_at_idx" ON "entity_observation" USING btree ("expires_at");--> statement-breakpoint
ALTER TABLE "opportunity" ADD CONSTRAINT "opportunity_organization_entity_id_entity_id_fk" FOREIGN KEY ("organization_entity_id") REFERENCES "public"."entity"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "opportunity_organization_entity_id_idx" ON "opportunity" USING btree ("organization_entity_id");