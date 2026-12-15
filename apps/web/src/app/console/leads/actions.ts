"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { leadActivities, leads, tours, withTenant } from "@twinlease/db";
import { LEAD_STAGES, TOUR_STATUSES, can, canMoveStage } from "@twinlease/schema";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { STAGE_LABEL } from "@/lib/crm";
import { requireOrg } from "@/lib/session";

const uuid = z.string().uuid();

async function scope() {
  const { user, org } = await requireOrg();
  if (!can(org.role, "leads.edit")) throw new Error("Not allowed");
  return { user, org };
}

function done(leadId: string) {
  revalidatePath(`/console/leads/${leadId}`);
  revalidatePath("/console/leads");
}

export async function addNoteAction(form: FormData) {
  const { user, org } = await scope();
  const parsed = z
    .object({
      leadId: uuid,
      kind: z.enum(["note", "call_logged", "text_sent", "email_sent"]),
      body: z.string().trim().min(1).max(4000),
    })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return;
  const { leadId, kind, body } = parsed.data;
  await withTenant(getDb(), org.orgId, async (tx) => {
    const [lead] = await tx.select({ stage: leads.stage }).from(leads).where(eq(leads.id, leadId));
    if (!lead) return;
    await tx.insert(leadActivities).values({ orgId: org.orgId, leadId, kind, body, actorId: user.id });
    // Reaching out moves a new lead to "contacted" automatically.
    const stage = kind !== "note" && lead.stage === "new" ? "contacted" : lead.stage;
    await tx.update(leads).set({ stage, lastActivityAt: new Date() }).where(eq(leads.id, leadId));
  });
  done(leadId);
}

export async function changeStageAction(form: FormData) {
  const { user, org } = await scope();
  const parsed = z
    .object({ leadId: uuid, stage: z.enum(LEAD_STAGES), reason: z.string().max(500).optional() })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return;
  const { leadId, stage, reason } = parsed.data;
  await withTenant(getDb(), org.orgId, async (tx) => {
    const [lead] = await tx.select({ stage: leads.stage }).from(leads).where(eq(leads.id, leadId));
    if (!lead || !canMoveStage(lead.stage, stage, LEAD_STAGES)) return;
    await tx.update(leads).set({ stage, lastActivityAt: new Date() }).where(eq(leads.id, leadId));
    await tx.insert(leadActivities).values({
      orgId: org.orgId,
      leadId,
      kind: "stage_changed",
      body: `${STAGE_LABEL[lead.stage]} → ${STAGE_LABEL[stage]}${reason ? `: ${reason}` : ""}`,
      actorId: user.id,
    });
  });
  done(leadId);
}

const TOUR_STATUS_TEXT: Record<(typeof TOUR_STATUSES)[number], string> = {
  requested: "Tour requested",
  confirmed: "Tour confirmed",
  completed: "Tour completed",
  cancelled: "Tour cancelled",
  no_show: "No-show",
};

export async function setTourStatusAction(form: FormData) {
  const { user, org } = await scope();
  const parsed = z
    .object({ leadId: uuid, tourId: uuid, status: z.enum(TOUR_STATUSES) })
    .safeParse(Object.fromEntries(form));
  if (!parsed.success) return;
  const { leadId, tourId, status } = parsed.data;
  await withTenant(getDb(), org.orgId, async (tx) => {
    const updated = await tx
      .update(tours)
      .set({ status })
      .where(and(eq(tours.id, tourId), eq(tours.leadId, leadId)))
      .returning({ id: tours.id });
    if (!updated.length) return;
    await tx.insert(leadActivities).values({
      orgId: org.orgId,
      leadId,
      kind: "tour_updated",
      body: TOUR_STATUS_TEXT[status],
      actorId: user.id,
    });
    const [lead] = await tx.select({ stage: leads.stage }).from(leads).where(eq(leads.id, leadId));
    const next =
      status === "completed" && lead && ["new", "contacted", "tour_scheduled"].includes(lead.stage)
        ? "toured"
        : lead?.stage;
    await tx.update(leads).set({ stage: next, lastActivityAt: new Date() }).where(eq(leads.id, leadId));
  });
  done(leadId);
  revalidatePath("/console/tours");
}
