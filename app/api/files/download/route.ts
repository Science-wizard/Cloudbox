import { NextRequest } from "next/server";
import { readDriveFile } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const file = await readDriveFile(request.nextUrl.searchParams.get("path") ?? "");
    const headers = new Headers({
      "Content-Disposition": `attachment; filename="${encodeHeaderValue(file.name)}"`,
      "Content-Length": String(file.size),
      "Content-Type": "application/octet-stream",
      "Last-Modified": file.modifiedAt,
    });

    return new Response(file.bytes, { headers });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Unable to download file." },
      { status: 404 },
    );
  }
}

function encodeHeaderValue(value: string) {
  return value.replaceAll("\\", "\\\\").replaceAll('"', '\\"');
}
