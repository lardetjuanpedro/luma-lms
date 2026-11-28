import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/verify";
import { getPageSchema, savePageSchema } from "@/lib/db/pages";
import { getSettings } from "@/lib/db/settings";
import { handleApiError } from "@/lib/api";

export const runtime = "nodejs";

// Admin-only: read a page schema for the designer.
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ pageId: string }> },
) {
  try {
    await requireRole(req, ["admin"]);
    const { pageId } = await params;
    const schema = await getPageSchema(pageId);
    return NextResponse.json(schema ?? { pageId, blocks: [], localeOverrides: {} });
  } catch (error) {
    return handleApiError(error);
  }
}

// Admin-only: persist a designer save (default locale → blocks, others →
// localeOverrides[locale]).
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ pageId: string }> },
) {
  try {
    const session = await requireRole(req, ["admin"]);
    const { pageId } = await params;
    const body = await req.json();

    if (!Array.isArray(body.blocks)) {
      throw new Error("Invalid payload: blocks must be an array");
    }

    const settings = await getSettings();
    await savePageSchema(
      pageId,
      {
        locale: body.locale ?? settings.i18n.defaultLocale,
        blocks: body.blocks,
        defaultLocale: settings.i18n.defaultLocale,
      },
      session.uid,
    );
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
