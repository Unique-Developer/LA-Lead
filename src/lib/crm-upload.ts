import fs from "fs/promises";
import path from "path";

export const UPLOAD_DIR = path.join(process.cwd(), "data", "uploads");

export async function ensureUploadDir(): Promise<void> {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
}
