CREATE TABLE "billing_event" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"provider" text NOT NULL,
	"event_id" text NOT NULL,
	"type" text NOT NULL,
	"payload" jsonb NOT NULL,
	"status" text DEFAULT 'received' NOT NULL,
	"error" text,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"processed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "checkout_session" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"plan_code" text NOT NULL,
	"provider" text NOT NULL,
	"status" text DEFAULT 'open' NOT NULL,
	"provider_session_id" text,
	"expires_at" timestamp with time zone NOT NULL,
	"completed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "career_profile" (
	"user_id" text PRIMARY KEY NOT NULL,
	"headline" text,
	"summary" text,
	"skills" text[] DEFAULT '{}'::text[] NOT NULL,
	"seniority" text,
	"years_experience" integer,
	"opportunity_types" text[] DEFAULT '{job,freelance_project}'::text[] NOT NULL,
	"match_threshold" integer DEFAULT 50 NOT NULL,
	"eligible_countries" text[] DEFAULT '{}'::text[] NOT NULL,
	"remote_only" boolean DEFAULT false NOT NULL,
	"employment_types" text[] DEFAULT '{}'::text[] NOT NULL,
	"pricing_models" text[] DEFAULT '{}'::text[] NOT NULL,
	"min_annual_salary" double precision,
	"salary_currency" text,
	"min_project_budget" double precision,
	"min_hourly_rate" double precision,
	"budget_currency" text,
	"excluded_keywords" text[] DEFAULT '{}'::text[] NOT NULL,
	"preferred_countries" text[] DEFAULT '{}'::text[] NOT NULL,
	"preferred_regions" text[] DEFAULT '{}'::text[] NOT NULL,
	"remote_preference" text,
	"categories" text[] DEFAULT '{}'::text[] NOT NULL,
	"industries" text[] DEFAULT '{}'::text[] NOT NULL,
	"keywords" text[] DEFAULT '{}'::text[] NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notification" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"opportunity_id" uuid NOT NULL,
	"match_id" uuid,
	"channel" text NOT NULL,
	"kind" text NOT NULL,
	"status" text NOT NULL,
	"skip_reason" text,
	"idempotency_key" text NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"last_error" text,
	"delivery_id" uuid,
	"sent_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "notification_idempotency_key_unique" UNIQUE("idempotency_key")
);
--> statement-breakpoint
CREATE TABLE "notification_delivery" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"channel" text NOT NULL,
	"kind" text NOT NULL,
	"status" text NOT NULL,
	"attempt" integer NOT NULL,
	"notification_count" integer NOT NULL,
	"provider_message_id" text,
	"error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notification_preference" (
	"user_id" text PRIMARY KEY NOT NULL,
	"email_enabled" boolean DEFAULT true NOT NULL,
	"frequency" text DEFAULT 'daily' NOT NULL,
	"digest_hour" integer DEFAULT 8 NOT NULL,
	"digest_weekday" integer DEFAULT 1 NOT NULL,
	"timezone" text DEFAULT 'UTC' NOT NULL,
	"paused_until" timestamp with time zone,
	"daily_cap" integer DEFAULT 20 NOT NULL,
	"unsubscribe_token" text NOT NULL,
	"last_digest_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "notification_preference_unsubscribe_token_unique" UNIQUE("unsubscribe_token")
);
--> statement-breakpoint
CREATE TABLE "opportunity_match" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"opportunity_id" uuid NOT NULL,
	"score" integer NOT NULL,
	"reasons" jsonb NOT NULL,
	"missing_skills" text[] DEFAULT '{}'::text[] NOT NULL,
	"scoring_version" integer NOT NULL,
	"feedback" text,
	"feedback_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "opportunity" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" text NOT NULL,
	"source_id" text NOT NULL,
	"source_opportunity_id" text NOT NULL,
	"canonical_url" text NOT NULL,
	"apply_url" text,
	"title" text NOT NULL,
	"title_normalized" text NOT NULL,
	"description_raw" text DEFAULT '' NOT NULL,
	"description_text" text DEFAULT '' NOT NULL,
	"organization_name" text,
	"organization_normalized" text,
	"published_at" timestamp with time zone,
	"first_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_verified_at" timestamp with time zone DEFAULT now() NOT NULL,
	"location_text" text,
	"countries" text[] DEFAULT '{}'::text[] NOT NULL,
	"eligibility_scope" text DEFAULT 'unknown' NOT NULL,
	"eligible_countries" text[] DEFAULT '{}'::text[] NOT NULL,
	"eligible_regions" text[] DEFAULT '{}'::text[] NOT NULL,
	"eligibility_text" text,
	"remote_type" text DEFAULT 'unknown' NOT NULL,
	"skills" text[] DEFAULT '{}'::text[] NOT NULL,
	"tags" text[] DEFAULT '{}'::text[] NOT NULL,
	"category" text,
	"industry" text,
	"seniority" text DEFAULT 'unknown' NOT NULL,
	"compensation_min" double precision,
	"compensation_max" double precision,
	"compensation_currency" text,
	"compensation_period" text DEFAULT 'unknown' NOT NULL,
	"compensation_text" text,
	"application_deadline" timestamp with time zone,
	"status" text DEFAULT 'active' NOT NULL,
	"status_changed_at" timestamp with time zone DEFAULT now() NOT NULL,
	"quality_status" text DEFAULT 'complete' NOT NULL,
	"quality_issues" text[] DEFAULT '{}'::text[] NOT NULL,
	"content_hash" text NOT NULL,
	"dedupe_key" text NOT NULL,
	"duplicate_of_id" uuid,
	"hidden_at" timestamp with time zone,
	"match_status" text DEFAULT 'pending' NOT NULL,
	"source_metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"search_vector" "tsvector" GENERATED ALWAYS AS (setweight(to_tsvector('english', coalesce("title", '')), 'A') || setweight(to_tsvector('english', coalesce("organization_name", '')), 'B') || setweight(to_tsvector('english', left(coalesce("description_text", ''), 20000)), 'C')) STORED,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "opportunity_job" (
	"opportunity_id" uuid PRIMARY KEY NOT NULL,
	"employment_type" text DEFAULT 'unknown' NOT NULL,
	"salary_annual_min" double precision,
	"salary_annual_max" double precision,
	"visa_sponsorship" text DEFAULT 'unknown' NOT NULL,
	"qualifications" text,
	"work_authorization" text
);
--> statement-breakpoint
CREATE TABLE "opportunity_project" (
	"opportunity_id" uuid PRIMARY KEY NOT NULL,
	"pricing_model" text DEFAULT 'unknown' NOT NULL,
	"budget_min" double precision,
	"budget_max" double precision,
	"hourly_rate_min" double precision,
	"hourly_rate_max" double precision,
	"estimated_duration" text,
	"workload" text,
	"deliverables" text,
	"client_country" text,
	"client_rating" double precision,
	"client_verified" boolean,
	"proposal_deadline" timestamp with time zone,
	"engagement_type" text,
	"bid_count" integer
);
--> statement-breakpoint
CREATE TABLE "saved_opportunity" (
	"user_id" text NOT NULL,
	"opportunity_id" uuid NOT NULL,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "saved_opportunity_user_id_opportunity_id_pk" PRIMARY KEY("user_id","opportunity_id")
);
--> statement-breakpoint
CREATE TABLE "saved_search" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"name" text NOT NULL,
	"filters" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "source" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"category" text NOT NULL,
	"opportunity_types" text[] DEFAULT '{}'::text[] NOT NULL,
	"website_url" text NOT NULL,
	"listing_url" text,
	"terms_url" text,
	"access_method" text NOT NULL,
	"adapter" text NOT NULL,
	"attribution" text,
	"enabled" boolean DEFAULT false NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"interval_minutes" integer DEFAULT 360 NOT NULL,
	"max_pages" integer DEFAULT 5 NOT NULL,
	"max_records" integer DEFAULT 500 NOT NULL,
	"concurrency" integer DEFAULT 1 NOT NULL,
	"rate_limit_per_minute" integer DEFAULT 10 NOT NULL,
	"timeout_ms" integer DEFAULT 20000 NOT NULL,
	"failure_threshold" integer DEFAULT 5 NOT NULL,
	"config" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"consecutive_failures" integer DEFAULT 0 NOT NULL,
	"last_run_at" timestamp with time zone,
	"last_success_at" timestamp with time zone,
	"last_error" text,
	"next_run_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "source_run" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source_id" text NOT NULL,
	"trigger" text NOT NULL,
	"triggered_by" text,
	"status" text DEFAULT 'queued' NOT NULL,
	"started_at" timestamp with time zone,
	"finished_at" timestamp with time zone,
	"duration_ms" integer,
	"pages_fetched" integer DEFAULT 0 NOT NULL,
	"requests_made" integer DEFAULT 0 NOT NULL,
	"items_seen" integer DEFAULT 0 NOT NULL,
	"items_created" integer DEFAULT 0 NOT NULL,
	"items_updated" integer DEFAULT 0 NOT NULL,
	"items_unchanged" integer DEFAULT 0 NOT NULL,
	"items_invalid" integer DEFAULT 0 NOT NULL,
	"error_kind" text,
	"error_message" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "plan" (
	"code" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"price_cents" integer DEFAULT 0 NOT NULL,
	"currency" text NOT NULL,
	"interval" text NOT NULL,
	"trial_days" integer DEFAULT 0 NOT NULL,
	"entitlements" jsonb NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "subscription" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"plan_code" text NOT NULL,
	"status" text NOT NULL,
	"provider" text NOT NULL,
	"provider_customer_id" text,
	"provider_subscription_id" text,
	"current_period_start" timestamp with time zone,
	"current_period_end" timestamp with time zone,
	"trial_ends_at" timestamp with time zone,
	"trial_used_at" timestamp with time zone,
	"cancel_at_period_end" boolean DEFAULT false NOT NULL,
	"canceled_at" timestamp with time zone,
	"ended_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "subscription_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "subscription_event" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"subscription_id" uuid NOT NULL,
	"user_id" text NOT NULL,
	"type" text NOT NULL,
	"from_status" text,
	"to_status" text NOT NULL,
	"cause" text NOT NULL,
	"metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "checkout_session" ADD CONSTRAINT "checkout_session_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "checkout_session" ADD CONSTRAINT "checkout_session_plan_code_plan_code_fk" FOREIGN KEY ("plan_code") REFERENCES "public"."plan"("code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "career_profile" ADD CONSTRAINT "career_profile_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification" ADD CONSTRAINT "notification_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification" ADD CONSTRAINT "notification_opportunity_id_opportunity_id_fk" FOREIGN KEY ("opportunity_id") REFERENCES "public"."opportunity"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification" ADD CONSTRAINT "notification_match_id_opportunity_match_id_fk" FOREIGN KEY ("match_id") REFERENCES "public"."opportunity_match"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification" ADD CONSTRAINT "notification_delivery_id_notification_delivery_id_fk" FOREIGN KEY ("delivery_id") REFERENCES "public"."notification_delivery"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification_delivery" ADD CONSTRAINT "notification_delivery_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification_preference" ADD CONSTRAINT "notification_preference_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunity_match" ADD CONSTRAINT "opportunity_match_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunity_match" ADD CONSTRAINT "opportunity_match_opportunity_id_opportunity_id_fk" FOREIGN KEY ("opportunity_id") REFERENCES "public"."opportunity"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunity" ADD CONSTRAINT "opportunity_source_id_source_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."source"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunity" ADD CONSTRAINT "opportunity_duplicate_of_id_opportunity_id_fk" FOREIGN KEY ("duplicate_of_id") REFERENCES "public"."opportunity"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunity_job" ADD CONSTRAINT "opportunity_job_opportunity_id_opportunity_id_fk" FOREIGN KEY ("opportunity_id") REFERENCES "public"."opportunity"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "opportunity_project" ADD CONSTRAINT "opportunity_project_opportunity_id_opportunity_id_fk" FOREIGN KEY ("opportunity_id") REFERENCES "public"."opportunity"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saved_opportunity" ADD CONSTRAINT "saved_opportunity_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saved_opportunity" ADD CONSTRAINT "saved_opportunity_opportunity_id_opportunity_id_fk" FOREIGN KEY ("opportunity_id") REFERENCES "public"."opportunity"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saved_search" ADD CONSTRAINT "saved_search_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "source_run" ADD CONSTRAINT "source_run_source_id_source_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."source"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subscription" ADD CONSTRAINT "subscription_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subscription" ADD CONSTRAINT "subscription_plan_code_plan_code_fk" FOREIGN KEY ("plan_code") REFERENCES "public"."plan"("code") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subscription_event" ADD CONSTRAINT "subscription_event_subscription_id_subscription_id_fk" FOREIGN KEY ("subscription_id") REFERENCES "public"."subscription"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "billing_event_provider_event_idx" ON "billing_event" USING btree ("provider","event_id");--> statement-breakpoint
CREATE INDEX "billing_event_status_idx" ON "billing_event" USING btree ("status");--> statement-breakpoint
CREATE INDEX "checkout_session_user_idx" ON "checkout_session" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "career_profile_skills_idx" ON "career_profile" USING gin ("skills");--> statement-breakpoint
CREATE INDEX "career_profile_types_idx" ON "career_profile" USING gin ("opportunity_types");--> statement-breakpoint
CREATE INDEX "notification_status_created_idx" ON "notification" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "notification_user_created_idx" ON "notification" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "notification_delivery_created_idx" ON "notification_delivery" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "notification_delivery_user_idx" ON "notification_delivery" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "opportunity_match_user_opportunity_idx" ON "opportunity_match" USING btree ("user_id","opportunity_id");--> statement-breakpoint
CREATE INDEX "opportunity_match_user_created_idx" ON "opportunity_match" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "opportunity_match_opportunity_idx" ON "opportunity_match" USING btree ("opportunity_id");--> statement-breakpoint
CREATE UNIQUE INDEX "opportunity_source_external_idx" ON "opportunity" USING btree ("source_id","source_opportunity_id");--> statement-breakpoint
CREATE INDEX "opportunity_type_published_idx" ON "opportunity" USING btree ("type","published_at");--> statement-breakpoint
CREATE INDEX "opportunity_first_seen_idx" ON "opportunity" USING btree ("first_seen_at");--> statement-breakpoint
CREATE INDEX "opportunity_status_idx" ON "opportunity" USING btree ("status");--> statement-breakpoint
CREATE INDEX "opportunity_dedupe_key_idx" ON "opportunity" USING btree ("dedupe_key");--> statement-breakpoint
CREATE INDEX "opportunity_duplicate_of_idx" ON "opportunity" USING btree ("duplicate_of_id");--> statement-breakpoint
CREATE INDEX "opportunity_match_status_idx" ON "opportunity" USING btree ("match_status");--> statement-breakpoint
CREATE INDEX "opportunity_skills_idx" ON "opportunity" USING gin ("skills");--> statement-breakpoint
CREATE INDEX "opportunity_search_idx" ON "opportunity" USING gin ("search_vector");--> statement-breakpoint
CREATE INDEX "opportunity_job_employment_type_idx" ON "opportunity_job" USING btree ("employment_type");--> statement-breakpoint
CREATE INDEX "opportunity_project_pricing_model_idx" ON "opportunity_project" USING btree ("pricing_model");--> statement-breakpoint
CREATE INDEX "saved_opportunity_user_created_idx" ON "saved_opportunity" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "saved_search_user_idx" ON "saved_search" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "source_due_idx" ON "source" USING btree ("enabled","status","next_run_at");--> statement-breakpoint
CREATE INDEX "source_run_source_created_idx" ON "source_run" USING btree ("source_id","created_at");--> statement-breakpoint
CREATE INDEX "source_run_status_idx" ON "source_run" USING btree ("status");--> statement-breakpoint
CREATE INDEX "source_run_created_idx" ON "source_run" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "subscription_status_period_idx" ON "subscription" USING btree ("status","current_period_end");--> statement-breakpoint
CREATE UNIQUE INDEX "subscription_provider_ref_idx" ON "subscription" USING btree ("provider","provider_subscription_id");--> statement-breakpoint
CREATE INDEX "subscription_event_subscription_idx" ON "subscription_event" USING btree ("subscription_id","created_at");