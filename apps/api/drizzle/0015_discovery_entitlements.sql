UPDATE "plan" SET "entitlements" = '{"discoverySearches":25,"discoveryMonitoring":true,"discoveryResults":1000}'::jsonb || "entitlements" WHERE "code" IN ('pro', 'pro_annual');--> statement-breakpoint
UPDATE "plan" SET "entitlements" = '{"discoverySearches":2,"discoveryMonitoring":false,"discoveryResults":50}'::jsonb || "entitlements";
