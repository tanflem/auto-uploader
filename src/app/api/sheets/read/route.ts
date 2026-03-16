import { NextRequest, NextResponse } from "next/server";
import { auth, getValidAccessToken } from "@/lib/auth";
import { parseSheetUrl, readSheet } from "@/lib/google-sheets";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = req.nextUrl.searchParams.get("url");
  const range = req.nextUrl.searchParams.get("range") || "Sheet1";

  if (!url) {
    return NextResponse.json(
      { error: "Missing 'url' query parameter" },
      { status: 400 }
    );
  }

  try {
    const spreadsheetId = parseSheetUrl(url);
    const accessToken = await getValidAccessToken(session.user.id);
    const rows = await readSheet(accessToken, spreadsheetId, range);
    return NextResponse.json({ rows });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to read sheet";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
