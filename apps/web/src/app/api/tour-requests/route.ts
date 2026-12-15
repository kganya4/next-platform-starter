import { NextResponse } from "next/server";
import { tourRequestInput } from "@twinlease/schema";
import { createTourRequest } from "@/lib/public";
import { rateLimit } from "@/lib/rate-limit";

/** Public endpoint behind the shopper page's tour form. */
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const limit = rateLimit(`tour:${ip}`, 8, 10 * 60_000);
  if (!limit.ok)
    return NextResponse.json(
      { error: "Too many requests. Try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterS) } },
    );
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = tourRequestInput.safeParse(body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[String(i.path[0] ?? "form")] ??= i.message;
    return NextResponse.json({ error: "Check the highlighted fields.", fields }, { status: 422 });
  }
  const result = await createTourRequest(parsed.data);
  if (!result.ok)
    return NextResponse.json(
      result.error === "slot_taken"
        ? { error: "That time was just taken. Pick another time." }
        : { error: "This property is not available." },
      { status: result.error === "slot_taken" ? 409 : 404 },
    );
  return NextResponse.json({ ok: true, startsAt: result.startsAt }, { status: 201 });
}
