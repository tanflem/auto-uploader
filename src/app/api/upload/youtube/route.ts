import { NextRequest, NextResponse } from "next/server";
import { auth, getValidAccessToken } from "@/lib/auth";
import { downloadVideo, downloadThumbnail } from "@/lib/video-download";
import { uploadToYouTube } from "@/lib/youtube";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { title, description, videoUrl, thumbnailUrl, rowIndex } = body;

  if (!title || !videoUrl) {
    return NextResponse.json(
      { error: "Missing required fields: title, videoUrl" },
      { status: 400 }
    );
  }

  const job = await prisma.uploadJob.create({
    data: {
      userId: session.user.id,
      sheetRowIndex: rowIndex ?? 0,
      title,
      description: description || "",
      videoUrl,
      thumbnailUrl: thumbnailUrl || null,
      status: "uploading",
    },
  });

  try {
    const accessToken = await getValidAccessToken(session.user.id);

    const videoFile = await downloadVideo(videoUrl);

    let thumbPath: string | undefined;
    if (thumbnailUrl) {
      try {
        thumbPath = await downloadThumbnail(thumbnailUrl);
      } catch (e) {
        console.error("Thumbnail download failed, continuing without:", e);
      }
    }

    const result = await uploadToYouTube({
      accessToken,
      filePath: videoFile.filePath,
      mimeType: videoFile.mimeType,
      title,
      description,
      thumbnailPath: thumbPath,
      privacyStatus: "private",
    });

    await prisma.uploadJob.update({
      where: { id: job.id },
      data: {
        status: "completed",
        platformVideoId: result.videoId,
      },
    });

    return NextResponse.json({
      success: true,
      videoId: result.videoId,
      url: result.url,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Upload failed";

    await prisma.uploadJob.update({
      where: { id: job.id },
      data: { status: "failed", error: message },
    });

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
