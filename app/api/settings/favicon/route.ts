import { NextRequest, NextResponse } from "next/server";
import { requireRole, ApiError } from "@/lib/auth/verify";
import { adminBucket, adminDb } from "@/lib/firebase/admin";
import { handleApiError } from "@/lib/api";

export const runtime = "nodejs";

const ALLOWED_TYPES = new Set([
  "image/png",
  "image/x-icon",
  "image/vnd.microsoft.icon",
  "image/webp",
  "image/jpeg",
]);
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB

// Admin-only favicon upload. The file is validated (size + type), written to
// Storage under `branding/`, made public, and its URL stored in
// settings/branding.faviconUrl — which the root layout reads server-side.
export async function POST(req: NextRequest) {
  try {
    await requireRole(req, ["admin"]);

    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      throw new ApiError(400, "No file provided");
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      throw new ApiError(400, "Invalid file type. Use PNG, ICO, WEBP or JPEG.");
    }
    if (file.size > MAX_SIZE) {
      throw new ApiError(400, "File too large (max 2 MB)");
    }

    const ext = file.type.includes("icon") ? "ico" : file.type.split("/")[1];
    const bytes = Buffer.from(await file.arrayBuffer());
    const path = `branding/favicon-${Date.now()}.${ext}`;

    const blob = adminBucket.file(path);
    await blob.save(bytes, { contentType: file.type, resumable: false });
    await blob.makePublic();

    const faviconUrl = `https://storage.googleapis.com/${adminBucket.name}/${path}`;
    await adminDb
      .collection("settings")
      .doc("app")
      .set({ "branding.faviconUrl": faviconUrl }, { merge: true });

    return NextResponse.json({ faviconUrl });
  } catch (error) {
    return handleApiError(error);
  }
}
