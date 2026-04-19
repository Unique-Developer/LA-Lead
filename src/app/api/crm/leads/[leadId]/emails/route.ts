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
  const subject = typeof b.subject === "string" ? b.subject.trim() : "";
  const emailBody = typeof b.body === "string" ? b.body : "";

  if (!subject) {
    return NextResponse.json({ error: "subject is required" }, { status: 400 });
  }

  await prisma.leadEmailLog.create({
    data: { leadKey, subject, body: emailBody },
  });

  const bundle = await getCrmBundle(leadKey);
  return NextResponse.json(bundle);
}
