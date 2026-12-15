-- Row-level tenant isolation for the CRM tables added in 0003 (see 0002 and DECISIONS.md D-005).
ALTER TABLE "lead_activities" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY tenant_isolation ON "lead_activities" USING (org_id = app_current_org()) WITH CHECK (org_id = app_current_org());
--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON "lead_activities" TO twinlease_tenant;
--> statement-breakpoint
ALTER TABLE "tour_availability" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY tenant_isolation ON "tour_availability" USING (org_id = app_current_org()) WITH CHECK (org_id = app_current_org());
--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON "tour_availability" TO twinlease_tenant;
