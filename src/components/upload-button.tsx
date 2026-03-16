"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

interface UploadButtonProps {
  rowIndex: number;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
}

type UploadStatus = "idle" | "uploading" | "completed" | "failed";

export function UploadButton({
  rowIndex,
  title,
  description,
  videoUrl,
  thumbnailUrl,
}: UploadButtonProps) {
  const [status, setStatus] = useState<UploadStatus>("idle");
  const [videoId, setVideoId] = useState<string | null>(null);

  async function handleUpload() {
    if (!videoUrl) {
      toast.error("No video URL provided for this row");
      return;
    }

    setStatus("uploading");
    toast.info(`Uploading "${title}" to YouTube...`);

    try {
      const res = await fetch("/api/upload/youtube", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rowIndex,
          title,
          description,
          videoUrl,
          thumbnailUrl,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }

      setStatus("completed");
      setVideoId(data.videoId);
      toast.success(`"${title}" uploaded successfully!`);
    } catch (e) {
      setStatus("failed");
      toast.error(
        e instanceof Error ? e.message : "Upload failed"
      );
    }
  }

  if (status === "completed" && videoId) {
    return (
      <div className="flex items-center gap-2">
        <Badge variant="default" className="bg-green-600 hover:bg-green-700">
          Uploaded
        </Badge>
        <a
          href={`https://youtube.com/watch?v=${videoId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-blue-500 hover:underline"
        >
          View
        </a>
      </div>
    );
  }

  if (status === "failed") {
    return (
      <div className="flex items-center gap-2">
        <Badge variant="destructive">Failed</Badge>
        <Button onClick={handleUpload} size="sm" variant="outline">
          Retry
        </Button>
      </div>
    );
  }

  return (
    <Button
      onClick={handleUpload}
      size="sm"
      disabled={status === "uploading" || !videoUrl}
    >
      {status === "uploading" ? (
        <span className="flex items-center gap-2">
          <span className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
          Uploading...
        </span>
      ) : (
        "Upload"
      )}
    </Button>
  );
}
