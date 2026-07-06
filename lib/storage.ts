import { mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";

export type DriveEntry = {
  name: string;
  path: string;
  type: "file" | "folder";
  size: number;
  modifiedAt: string;
  extension: string;
};

export type DriveListing = {
  path: string;
  breadcrumbs: Array<{ name: string; path: string }>;
  entries: DriveEntry[];
  stats: {
    files: number;
    folders: number;
    bytes: number;
  };
};

const DEFAULT_ROOT = path.join(process.cwd(), "storage", "drive");
const CONFIGURED_ROOT = process.env.CLOUDBOX_STORAGE_ROOT;

export const DRIVE_ROOT = CONFIGURED_ROOT
  ? path.resolve(/* turbopackIgnore: true */ CONFIGURED_ROOT)
  : DEFAULT_ROOT;

function normalizeDrivePath(input = "") {
  const decoded = input.trim().replaceAll("\\", "/");
  const normalized = path.posix.normalize(`/${decoded}`).replace(/^\/+/, "");

  if (normalized === "." || normalized === "") {
    return "";
  }

  if (normalized.startsWith("../") || normalized === "..") {
    throw new Error("Path escapes the drive root.");
  }

  return normalized;
}

export function resolveDrivePath(input = "") {
  const drivePath = normalizeDrivePath(input);
  const absolutePath = path.resolve(DRIVE_ROOT, drivePath);
  const relative = path.relative(DRIVE_ROOT, absolutePath);

  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error("Path escapes the drive root.");
  }

  return { drivePath, absolutePath };
}

export function safeName(input: string) {
  const name = input.trim();

  if (!name || name === "." || name === ".." || name.includes("/") || name.includes("\\")) {
    throw new Error("Use a plain file or folder name.");
  }

  return name;
}

export async function ensureDriveRoot() {
  await mkdir(DRIVE_ROOT, { recursive: true });
}

export async function getDriveListing(inputPath = ""): Promise<DriveListing> {
  await ensureDriveRoot();
  const { drivePath, absolutePath } = resolveDrivePath(inputPath);
  const directoryStat = await stat(absolutePath).catch(() => null);

  if (!directoryStat) {
    throw new Error("Folder not found.");
  }

  if (!directoryStat.isDirectory()) {
    throw new Error("Path is not a folder.");
  }

  const dirents = await readdir(absolutePath, { withFileTypes: true });
  const entries = await Promise.all(
    dirents
      .filter((dirent) => !dirent.name.startsWith("."))
      .map(async (dirent) => {
        const childAbsolutePath = path.join(absolutePath, dirent.name);
        const childStat = await stat(childAbsolutePath);
        const childDrivePath = path.posix.join(drivePath, dirent.name);

        return {
          name: dirent.name,
          path: childDrivePath,
          type: dirent.isDirectory() ? "folder" : "file",
          size: dirent.isDirectory() ? 0 : childStat.size,
          modifiedAt: childStat.mtime.toISOString(),
          extension: dirent.isDirectory() ? "" : path.extname(dirent.name).replace(".", "").toLowerCase(),
        } satisfies DriveEntry;
      }),
  );

  entries.sort((a, b) => {
    if (a.type !== b.type) {
      return a.type === "folder" ? -1 : 1;
    }

    return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
  });

  const folders = entries.filter((entry) => entry.type === "folder").length;
  const files = entries.length - folders;
  const bytes = entries.reduce((total, entry) => total + entry.size, 0);

  return {
    path: drivePath,
    breadcrumbs: breadcrumbsFor(drivePath),
    entries,
    stats: { files, folders, bytes },
  };
}

export async function createDriveFolder(parentPath: string, folderName: string) {
  await ensureDriveRoot();
  const name = safeName(folderName);
  const { absolutePath } = resolveDrivePath(path.posix.join(parentPath, name));
  await mkdir(absolutePath, { recursive: false });
}

export async function writeDriveFile(parentPath: string, file: File) {
  await ensureDriveRoot();
  const name = safeName(file.name);
  const { absolutePath } = resolveDrivePath(path.posix.join(parentPath, name));
  const bytes = await file.arrayBuffer();
  await writeFile(absolutePath, Buffer.from(bytes));
}

export async function deleteDrivePath(inputPath: string) {
  const { drivePath, absolutePath } = resolveDrivePath(inputPath);

  if (!drivePath) {
    throw new Error("The drive root cannot be deleted.");
  }

  await rm(absolutePath, { recursive: true, force: false });
}

export async function readDriveFile(inputPath: string) {
  const { drivePath, absolutePath } = resolveDrivePath(inputPath);
  const fileStat = await stat(absolutePath);

  if (!drivePath || !fileStat.isFile()) {
    throw new Error("File not found.");
  }

  return {
    name: path.basename(absolutePath),
    size: fileStat.size,
    modifiedAt: fileStat.mtime.toISOString(),
    bytes: await readFile(absolutePath),
  };
}

function breadcrumbsFor(drivePath: string) {
  const crumbs = [{ name: "Home", path: "" }];
  const segments = drivePath.split("/").filter(Boolean);

  segments.forEach((segment, index) => {
    crumbs.push({
      name: segment,
      path: segments.slice(0, index + 1).join("/"),
    });
  });

  return crumbs;
}
