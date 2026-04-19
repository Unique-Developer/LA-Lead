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
  const title = typeof b.title === "string" ? b.title.trim() : "";
  const kind = typeof b.kind === "string" ? b.kind.trim() : "note";
  const noteBody = typeof b.body === "string" ? b.body : "";

  if (!title) {
    return NextResponse.json({ error: "title is required" }, { status: 400 });
  }

  await prisma.leadActivity.create({
    data: {
      leadKey,
      kind: kind || "note",
      title,
      body: noteBody,
    },
  });

  const bundle = await getCrmBundle(leadKey);
  return NextResponse.json(bundle);
}
