import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCrmBundle } from "@/lib/crm-service";
import { isSessionValid, unauthorizedJson } from "@/lib/require-session";
import { slugToLeadKey } from "@/lib/lead-route";

export const runtime = "nodejs";

export async function POST(
  request: Request,
  context: { params: Promise<{ leadId: string }> },
) {
  if (!(await isSessionValid())) return unauthorizedJson();
  const { leadId } = await context.params;
  const leadKey = slugToLeadKey(leadId);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const b = body as Record<string, unknown>;
  const summary = typeof b.summary === "string" ? b.summary.trim() : "";
  const duration = typeof b.duration === "string" ? b.duration : "";

  if (!summary) {
    return NextResponse.json({ error: "summary is required" }, { status: 400 });
  }

  await prisma.leadCallLog.create({
    data: { leadKey, summary, duration: duration ?? "" },
  });

  const bundle = await getCrmBundle(leadKey);
  return NextResponse.json(bundle);
}
