import { randomUUID } from "crypto";
import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import {
  isCloudinaryConfigured,
  uploadBufferToCloudinary,
} from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";
import { getCrmBundle } from "@/lib/crm-service";
import { ensureUploadDir, UPLOAD_DIR } from "@/lib/crm-upload";
import { isSessionValid, unauthorizedJson } from "@/lib/require-session";
import { slugToLeadKey } from "@/lib/lead-route";

export const runtime = "nodejs";

const MAX_BYTES = 15 * 1024 * 1024;

function safeBaseName(name: string): string {
  return name.replace(/[/\\?%*:|"<>]/g, "_").slice(0, 180) || "file";
}

export async function POST(
  request: Request,
  context: { params: Promise<{ leadId: string }> },
) {
  if (!(await isSessionValid())) return unauthorizedJson();
  const { leadId } = await context.params;
  const leadKey = slugToLeadKey(leadId);

  const ct = request.headers.get("content-type") || "";
  if (!ct.includes("multipart/form-data")) {
    return NextResponse.json(
      { error: "Expected multipart/form-data" },
      { status: 400 },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch (err) {
    console.error("Failed to parse multipart form-data", { ct, err });
    const message =
      process.env.NODE_ENV === "development"
        ? err instanceof Error
          ? err.message
          : String(err)
        : undefined;
    return NextResponse.json(
      { error: "Invalid multipart/form-data", message },
      { status: 400 },
    );
  }
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing file field" }, { status: 400 });
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "File too large (max 15MB)" },
      { status: 413 },
    );
  }

  const originalName = safeBaseName(file.name || "upload");
  const buf = Buffer.from(await file.arrayBuffer());

  let storedName: string;
  let cloudinaryResourceType: string | null = null;

  if (isCloudinaryConfigured()) {
    try {
      const up = await uploadBufferToCloudinary(buf, originalName);
      storedName = up.publicId;
      cloudinaryResourceType = up.resourceType;
    } catch (err) {
      console.error("Cloudinary upload failed", err);
      const message =
        process.env.NODE_ENV === "development"
          ? err instanceof Error
            ? err.message
            : String(err)
          : undefined;
      return NextResponse.json(
        { error: "Cloud storage upload failed", message },
        { status: 502 },
      );
    }
  } else {
    storedName = `${randomUUID()}-${originalName}`;
    await ensureUploadDir();
    await fs.writeFile(path.join(UPLOAD_DIR, storedName), buf);
  }

  await prisma.leadDocument.create({
    data: {
      leadKey,
      storedName,
      originalName,
      mime: file.type || "application/octet-stream",
      sizeBytes: buf.length,
      cloudinaryResourceType,
    },
  });

  await prisma.leadActivity.create({
    data: {
      leadKey,
      kind: "doc",
      title: `Document uploaded: ${originalName}`,
      body: "",
    },
  });

  const bundle = await getCrmBundle(leadKey);
  return NextResponse.json(bundle);
}
