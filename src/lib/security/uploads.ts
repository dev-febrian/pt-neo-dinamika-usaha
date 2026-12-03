import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { validatePdfBuffer } from "@/lib/security/validation";

const PRIVATE_UPLOAD_ROOT = path.resolve(process.cwd(), "storage", "uploads");

/**
 * Saves an applicant's PDF resume outside `public/` under a randomized UUID key
 * so uploaded files are never directly executable or publicly guessable.
 */
export async function savePrivateCvPdf(
  file: File
): Promise<{ storageKey: string; originalName: string; sizeBytes: number }> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const check = validatePdfBuffer(buffer, file.name);
  if (!check.ok) {
    throw new Error(check.error || "Invalid PDF upload.");
  }

  await fs.mkdir(PRIVATE_UPLOAD_ROOT, { recursive: true });

  const storageKey = `${crypto.randomUUID()}.pdf`;
  const targetPath = path.join(PRIVATE_UPLOAD_ROOT, storageKey);

  // Defense-in-depth path containment check
  if (!targetPath.startsWith(PRIVATE_UPLOAD_ROOT)) {
    throw new Error("Invalid storage target.");
  }

  await fs.writeFile(targetPath, buffer, { mode: 0o600 });

  const cleanOriginalName = path.basename(file.name).replace(/[^a-zA-Z0-9._\-\s]/g, "_").slice(0, 120);

  return {
    storageKey,
    originalName: cleanOriginalName || "applicant-cv.pdf",
    sizeBytes: buffer.byteLength,
  };
}

/**
 * Reads a stored private CV PDF safely by validating strict UUID filename format.
 */
export async function readPrivateCvPdf(storageKey: string): Promise<Buffer | null> {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.pdf$/i.test(storageKey)) {
    return null;
  }

  const targetPath = path.join(PRIVATE_UPLOAD_ROOT, storageKey);
  if (!targetPath.startsWith(PRIVATE_UPLOAD_ROOT)) {
    return null;
  }

  try {
    return await fs.readFile(targetPath);
  } catch {
    return null;
  }
}
