import { google } from "googleapis";
import { createReadStream } from "fs";
import { unlink } from "fs/promises";

export interface UploadParams {
  accessToken: string;
  filePath: string;
  mimeType: string;
  title: string;
  description?: string;
  thumbnailPath?: string;
  privacyStatus?: "public" | "private" | "unlisted";
}

export interface UploadResult {
  videoId: string;
  url: string;
}

export async function uploadToYouTube(
  params: UploadParams
): Promise<UploadResult> {
  const {
    accessToken,
    filePath,
    mimeType,
    title,
    description = "",
    thumbnailPath,
    privacyStatus = "private",
  } = params;

  const auth = new google.auth.OAuth2();
  auth.setCredentials({ access_token: accessToken });

  const youtube = google.youtube({ version: "v3", auth });

  const response = await youtube.videos.insert({
    part: ["snippet", "status"],
    requestBody: {
      snippet: {
        title,
        description,
      },
      status: {
        privacyStatus,
      },
    },
    media: {
      mimeType,
      body: createReadStream(filePath),
    },
  });

  const videoId = response.data.id;
  if (!videoId) throw new Error("Upload succeeded but no video ID returned");

  if (thumbnailPath) {
    try {
      await youtube.thumbnails.set({
        videoId,
        media: {
          mimeType: "image/jpeg",
          body: createReadStream(thumbnailPath),
        },
      });
    } catch (e) {
      console.error("Thumbnail upload failed (video still uploaded):", e);
    }
  }

  // Clean up temp files
  try {
    await unlink(filePath);
    if (thumbnailPath) await unlink(thumbnailPath);
  } catch {
    // Ignore cleanup errors
  }

  return {
    videoId,
    url: `https://youtube.com/watch?v=${videoId}`,
  };
}
