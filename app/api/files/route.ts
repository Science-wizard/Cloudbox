import { NextRequest } from "next/server";
import {
  createDriveFolder,
  deleteDrivePath,
  getDriveListing,
  writeDriveFile,
} from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const listing = await getDriveListing(request.nextUrl.searchParams.get("path") ?? "");
    return Response.json(listing);
  } catch (error) {
    return Response.json({ error: messageFor(error) }, { status: 400 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const action = String(formData.get("action") ?? "upload");
    const currentPath = String(formData.get("path") ?? "");

    if (action === "folder") {
      await createDriveFolder(currentPath, String(formData.get("name") ?? ""));
      return Response.json({ ok: true });
    }

    const files = formData.getAll("files").filter((item): item is File => item instanceof File);

    if (files.length === 0) {
      return Response.json({ error: "Choose at least one file." }, { status: 400 });
    }

    await Promise.all(files.map((file) => writeDriveFile(currentPath, file)));
    return Response.json({ ok: true, uploaded: files.length });
  } catch (error) {
    return Response.json({ error: messageFor(error) }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await deleteDrivePath(request.nextUrl.searchParams.get("path") ?? "");
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: messageFor(error) }, { status: 400 });
  }
}

function messageFor(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong.";
}
