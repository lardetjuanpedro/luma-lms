import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/verify";
import { getSettings, saveSettings } from "@/lib/db/settings";
import { handleApiError } from "@/lib/api";

export const runtime = "nodejs";

// Public: branding + i18n (contains no secrets; the client needs it for the
// admin settings form and locale switching).
export async function GET() {
  try {
    return NextResponse.json(await getSettings());
  } catch (error) {
    return handleApiError(error);
  }
}

// Admin-only: update branding / enabled locales.
export async function PUT(req: NextRequest) {
  try {
    await requireRole(req, ["admin"]);
    const body = await req.json();
    await saveSettings(body);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
