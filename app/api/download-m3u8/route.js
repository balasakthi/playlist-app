import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
  const m3u8FilePath = "/tmp/streams.m3u8";

  if (!fs.existsSync(m3u8FilePath)) {
    return NextResponse.json(
      { error: "Playlist file not found" },
      { status: 404 }
    );
  }

  const fileContent = fs.readFileSync(m3u8FilePath);
  return new NextResponse(fileContent, {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.apple.mpegurl",
      "Content-Disposition": "attachment; filename=streams.m3u8",
    },
  });
}
