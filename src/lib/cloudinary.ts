import { v2 as cloudinary } from "cloudinary";
import { Readable } from "node:stream";

function configure(): void {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) return;
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
  });
}

configure();

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
  );
}

export async function uploadBufferToCloudinary(
  buffer: Buffer,
  originalName: string,
): Promise<{ publicId: string; resourceType: string }> {
  const stream = Readable.from(buffer);
  const folder = process.env.CLOUDINARY_FOLDER || "la-lead-crm";

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "auto",
        use_filename: false,
        unique_filename: true,
      },
      (error, result) => {
        if (error) reject(error);
        else if (!result) reject(new Error("Cloudinary: empty result"));
        else
          resolve({
            publicId: result.public_id,
            resourceType: result.resource_type,
          });
      },
    );
    stream.pipe(uploadStream);
  });
}

export function cloudinaryDownloadUrl(
  publicId: string,
  resourceType: string,
  originalName: string,
  opts?: { asAttachment?: boolean },
): string {
  const flagName =
    originalName.replace(/[/\\?%*:|"<>]/g, "_").slice(0, 180) || "file";
  const asAttachment = opts?.asAttachment ?? true;
  return cloudinary.url(publicId, {
    resource_type: resourceType as "image" | "video" | "raw",
    secure: true,
    ...(asAttachment ? { flags: `attachment:${flagName}` } : {}),
  });
}

export async function deleteCloudinaryAsset(
  publicId: string,
  resourceType: string,
): Promise<void> {
  await cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType as "image" | "video" | "raw",
  });
}
