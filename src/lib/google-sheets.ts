import { google } from "googleapis";

export interface SheetRow {
  rowIndex: number;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
}

export function parseSheetUrl(url: string): string {
  const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (!match) throw new Error("Invalid Google Sheet URL");
  return match[1];
}

export async function readSheet(
  accessToken: string,
  spreadsheetId: string,
  range = "Sheet1"
): Promise<SheetRow[]> {
  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: accessToken });

  const sheets = google.sheets({ version: "v4", auth });

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range,
  });

  const rows = response.data.values;
  if (!rows || rows.length < 2) return [];

  const headers = rows[0].map((h: string) => h.toLowerCase().trim());
  const titleIdx = headers.findIndex((h: string) =>
    h.includes("title")
  );
  const descIdx = headers.findIndex((h: string) =>
    h.includes("description")
  );
  const videoIdx = headers.findIndex((h: string) =>
    h.includes("video")
  );
  const thumbIdx = headers.findIndex((h: string) =>
    h.includes("thumbnail") || h.includes("image")
  );

  return rows.slice(1).map((row: string[], i: number) => ({
    rowIndex: i + 1,
    title: row[titleIdx] || "",
    description: row[descIdx] || "",
    videoUrl: row[videoIdx] || "",
    thumbnailUrl: row[thumbIdx] || "",
  }));
}
