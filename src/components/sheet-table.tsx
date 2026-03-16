"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UploadButton } from "./upload-button";

export interface SheetRowData {
  rowIndex: number;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
}

interface SheetTableProps {
  rows: SheetRowData[];
}

export function SheetTable({ rows }: SheetTableProps) {
  if (rows.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
        No rows found. Make sure the sheet has headers: Title, Description,
        Video URL, Thumbnail URL
      </div>
    );
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">#</TableHead>
            <TableHead>Title</TableHead>
            <TableHead className="hidden md:table-cell">Description</TableHead>
            <TableHead className="hidden lg:table-cell">Video URL</TableHead>
            <TableHead className="w-32 text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.rowIndex}>
              <TableCell className="font-mono text-muted-foreground">
                {row.rowIndex}
              </TableCell>
              <TableCell className="font-medium">{row.title}</TableCell>
              <TableCell className="hidden max-w-xs truncate md:table-cell">
                {row.description}
              </TableCell>
              <TableCell className="hidden max-w-xs truncate font-mono text-xs lg:table-cell">
                {row.videoUrl}
              </TableCell>
              <TableCell className="text-right">
                <UploadButton
                  rowIndex={row.rowIndex}
                  title={row.title}
                  description={row.description}
                  videoUrl={row.videoUrl}
                  thumbnailUrl={row.thumbnailUrl}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
