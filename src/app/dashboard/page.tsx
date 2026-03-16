"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Nav } from "@/components/nav";
import { SheetTable, type SheetRowData } from "@/components/sheet-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";

export default function Dashboard() {
  const { status } = useSession();
  const router = useRouter();

  const [sheetUrl, setSheetUrl] = useState("");
  const [range, setRange] = useState("Sheet1");
  const [rows, setRows] = useState<SheetRowData[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
    }
  }, [status, router]);

  async function handleLoadSheet() {
    if (!sheetUrl) {
      toast.error("Please enter a Google Sheet URL");
      return;
    }

    setLoading(true);
    try {
      const params = new URLSearchParams({ url: sheetUrl, range });
      const res = await fetch(`/api/sheets/read?${params}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to read sheet");
      }

      setRows(data.rows);
      setHasLoaded(true);
      toast.success(`Loaded ${data.rows.length} rows from sheet`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load sheet");
    } finally {
      setLoading(false);
    }
  }

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (status === "unauthenticated") return null;

  return (
    <div className="min-h-screen bg-background">
      <Nav />

      <main className="mx-auto max-w-5xl px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Google Sheet</CardTitle>
            <CardDescription>
              Paste your Google Sheet URL below. The sheet should have columns
              for Title, Description, Video URL, and Thumbnail URL.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="flex-1 space-y-2">
                <Label htmlFor="sheet-url">Sheet URL</Label>
                <Input
                  id="sheet-url"
                  placeholder="https://docs.google.com/spreadsheets/d/..."
                  value={sheetUrl}
                  onChange={(e) => setSheetUrl(e.target.value)}
                />
              </div>
              <div className="w-full space-y-2 sm:w-36">
                <Label htmlFor="range">Range</Label>
                <Input
                  id="range"
                  placeholder="Sheet1"
                  value={range}
                  onChange={(e) => setRange(e.target.value)}
                />
              </div>
              <Button
                onClick={handleLoadSheet}
                disabled={loading}
                className="sm:mb-0"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Loading...
                  </span>
                ) : (
                  "Load Sheet"
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {hasLoaded && (
          <div className="mt-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                Videos ({rows.length})
              </h2>
            </div>
            <SheetTable rows={rows} />
          </div>
        )}

        {!hasLoaded && (
          <div className="mt-12 text-center text-muted-foreground">
            <p className="text-lg">Load a Google Sheet to get started</p>
            <p className="mt-2 text-sm">
              Your sheet should have headers like: Title, Description, Video
              URL, Thumbnail URL
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
