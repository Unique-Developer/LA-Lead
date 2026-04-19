import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCrmBundle } from "@/lib/crm-service";
import { isSessionValid, unauthorizedJson } from "@/lib/require-session";
import { slugToLeadKey } from "@/lib/lead-route";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ leadId: string }> },
) {
  if (!(await isSessionValid())) return unauthorizedJson();
  const { leadId } = await context.params;
  const leadKey = slugToLeadKey(leadId);
  const bundle = await getCrmBundle(leadKey);
  return NextResponse.json(bundle);
}

export async function PATCH(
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
  const notes = typeof b.notes === "string" ? b.notes : undefined;
  const followUp1 = typeof b.followUp1 === "string" ? b.followUp1 : undefined;
  const followUp2 = typeof b.followUp2 === "string" ? b.followUp2 : undefined;
  const followUp3 = typeof b.followUp3 === "string" ? b.followUp3 : undefined;
  const appTags = typeof b.appTags === "string" ? b.appTags : undefined;

  if (
    notes === undefined &&
    followUp1 === undefined &&
    followUp2 === undefined &&
    followUp3 === undefined &&
    appTags === undefined
  ) {
    return NextResponse.json({ error: "No fields to update" }, { status: 400 });
  }

  await prisma.leadCrm.upsert({
    where: { leadKey },
    create: {
      leadKey,
      notes: notes ?? "",
      followUp1: followUp1 ?? "",
      followUp2: followUp2 ?? "",
      followUp3: followUp3 ?? "",
      appTags: appTags ?? "",
    },
    update: {
      ...(notes !== undefined ? { notes } : {}),
      ...(followUp1 !== undefined ? { followUp1 } : {}),
      ...(followUp2 !== undefined ? { followUp2 } : {}),
      ...(followUp3 !== undefined ? { followUp3 } : {}),
      ...(appTags !== undefined ? { appTags } : {}),
    },
  });

  const bundle = await getCrmBundle(leadKey);
  return NextResponse.json(bundle);
}
