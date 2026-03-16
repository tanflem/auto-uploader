import { createWriteStream } from "fs";
import { mkdir } from "fs/promises";
import { join } from "path";
import { randomUUID } from "crypto";
import { Readable } from "stream";
import { pipeline } from "stream/promises";

const TMP_DIR = process.env.TMP_DIR || join(process.cwd(), "tmp");

function extractGDriveId(url: string): string | null {
  const patterns = [
    /\/file\/d\/([a-zA-Z0-9_-]+)/,
    /id=([a-zA-Z0-9_-]+)/,
    /\/open\?id=([a-zA-Z0-9_-]+)/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

function getDirectUrl(url: string): string {
  const gdriveId = extractGDriveId(url);
  if (gdriveId) {
    return `https://drive.google.com/uc?export=download&id=${gdriveId}&confirm=t`;
  }
  return url;
}

export interface DownloadResult {
  filePath: string;
  mimeType: string;
  size: number;
}

export async function downloadVideo(url: string): Promise<DownloadResult> {
  await mkdir(TMP_DIR, { recursive: true });

  const directUrl = getDirectUrl(url);
  const response = await fetch(directUrl, { redirect: "follow" });

  if (!response.ok) {
    throw new Error(`Download failed: ${response.status} ${response.statusText}`);
  }

  const contentType = response.headers.get("content-type") || "video/mp4";
  const ext = contentType.includes("mp4")
    ? ".mp4"
    : contentType.includes("webm")
      ? ".webm"
      : contentType.includes("quicktime")
        ? ".mov"
        : ".mp4";

  const filename = `${randomUUID()}${ext}`;
  const filePath = join(TMP_DIR, filename);

  const body = response.body;
  if (!body) throw new Error("Response body is empty");

  const nodeStream = Readable.fromWeb(body as never);
  const writeStream = createWriteStream(filePath);
  await pipeline(nodeStream, writeStream);

  const size = writeStream.bytesWritten;
  return { filePath, mimeType: contentType, size };
}

export async function downloadThumbnail(url: string): Promise<string> {
  await mkdir(TMP_DIR, { recursive: true });

  const directUrl = getDirectUrl(url);
  const response = await fetch(directUrl, { redirect: "follow" });

  if (!response.ok) {
    throw new Error(`Thumbnail download failed: ${response.status}`);
  }

  const contentType = response.headers.get("content-type") || "image/jpeg";
  const ext = contentType.includes("png") ? ".png" : ".jpg";
  const filename = `thumb-${randomUUID()}${ext}`;
  const filePath = join(TMP_DIR, filename);

  const body = response.body;
  if (!body) throw new Error("Response body is empty");

  const nodeStream = Readable.fromWeb(body as never);
  const writeStream = createWriteStream(filePath);
  await pipeline(nodeStream, writeStream);

  return filePath;
}
