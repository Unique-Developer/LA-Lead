import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import {
  cloudinaryDownloadUrl,
  isCloudinaryConfigured,
} from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";
import { UPLOAD_DIR } from "@/lib/crm-upload";
import { isSessionValid, unauthorizedJson } from "@/lib/require-session";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!(await isSessionValid())) return unauthorizedJson();
  const { id } = await context.params;
  const inline = new URL(request.url).searchParams.get("inline") === "1";

  const doc = await prisma.leadDocument.findUnique({ where: { id } });
  if (!doc) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (doc.cloudinaryResourceType) {
    if (!isCloudinaryConfigured()) {
      return NextResponse.json(
        { error: "Cloud storage is not configured" },
        { status: 503 },
      );
    }
    const url = cloudinaryDownloadUrl(
      doc.storedName,
      doc.cloudinaryResourceType,
      doc.originalName,
      { asAttachment: !inline },
    );
    return NextResponse.redirect(url, 302);
  }

  const full = path.join(UPLOAD_DIR, doc.storedName);
  let buf: Buffer;
  try {
    buf = await fs.readFile(full);
  } catch {
    return NextResponse.json({ error: "File missing" }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(buf), {
    headers: {
      "Content-Type": doc.mime,
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${encodeURIComponent(doc.originalName)}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
