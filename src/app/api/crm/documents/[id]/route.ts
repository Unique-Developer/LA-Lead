import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { deleteCloudinaryAsset, isCloudinaryConfigured } from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";
import { UPLOAD_DIR } from "@/lib/crm-upload";
import { isSessionValid, unauthorizedJson } from "@/lib/require-session";

export const runtime = "nodejs";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!(await isSessionValid())) return unauthorizedJson();
  const { id } = await context.params;

  const doc = await prisma.leadDocument.findUnique({ where: { id } });
  if (!doc) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (doc.cloudinaryResourceType) {
    if (isCloudinaryConfigured()) {
      try {
        await deleteCloudinaryAsset(doc.storedName, doc.cloudinaryResourceType);
      } catch {
        /* asset may already be gone */
      }
    }
  } else {
    try {
      await fs.unlink(path.join(UPLOAD_DIR, doc.storedName));
    } catch {
      /* file may already be gone */
    }
  }

  await prisma.leadDocument.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}
