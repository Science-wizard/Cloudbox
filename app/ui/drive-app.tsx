"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";

type DriveEntry = {
  name: string;
  path: string;
  type: "file" | "folder";
  size: number;
  modifiedAt: string;
  extension: string;
};

type DriveListing = {
  path: string;
  breadcrumbs: Array<{ name: string; path: string }>;
  entries: DriveEntry[];
  stats: {
    files: number;
    folders: number;
    bytes: number;
  };
};

const emptyListing: DriveListing = {
  path: "",
  breadcrumbs: [{ name: "Home", path: "" }],
  entries: [],
  stats: { files: 0, folders: 0, bytes: 0 },
};

export default function DriveApp() {
  const [listing, setListing] = useState<DriveListing>(emptyListing);
  const [currentPath, setCurrentPath] = useState("");
  const [folderName, setFolderName] = useState("");
  const [uploadLabel, setUploadLabel] = useState("Choose files");
  const [status, setStatus] = useState("Ready");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void loadPath(currentPath);
  }, [currentPath]);

  const totalItems = listing.stats.files + listing.stats.folders;

  async function loadPath(path: string) {
    setLoading(true);
    try {
      const response = await fetch(`/api/files?path=${encodeURIComponent(path)}`, { cache: "no-store" });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Unable to load files.");
      }

      setListing(data);
      setStatus(path ? `Opened /${path}` : "Opened drive root");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to load files.");
    } finally {
      setLoading(false);
    }
  }

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const files = fileInputRef.current?.files;

    if (!files || files.length === 0) {
      setStatus("Pick files before uploading.");
      return;
    }

    const formData = new FormData();
    formData.set("path", listing.path);
    Array.from(files).forEach((file) => formData.append("files", file));

    await mutate("Uploading files...", fetch("/api/files", { method: "POST", body: formData }));
    event.currentTarget.reset();
    setUploadLabel("Choose files");
  }

  async function handleCreateFolder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!folderName.trim()) {
      setStatus("Name the folder first.");
      return;
    }

    const formData = new FormData();
    formData.set("action", "folder");
    formData.set("path", listing.path);
    formData.set("name", folderName);

    await mutate("Creating folder...", fetch("/api/files", { method: "POST", body: formData }));
    setFolderName("");
  }

  async function deleteEntry(entry: DriveEntry) {
    const confirmed = window.confirm(`Delete ${entry.name}? This cannot be undone.`);
    if (!confirmed) return;

    await mutate(
      `Deleting ${entry.name}...`,
      fetch(`/api/files?path=${encodeURIComponent(entry.path)}`, { method: "DELETE" }),
    );
  }

  async function logout() {
    await fetch("/api/auth", { method: "DELETE" });
    window.location.href = "/login";
  }

  async function mutate(pendingStatus: string, request: Promise<Response>) {
    setBusy(true);
    setStatus(pendingStatus);

    try {
      const response = await request;
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error ?? "Action failed.");
      }

      await loadPath(listing.path);
      setStatus("Done");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Action failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f6f0df] text-[#151515]">
      <header className="border-b-4 border-black bg-[#151515] px-5 py-5 text-white sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <Link href="/" className="flex items-center gap-3 font-mono text-lg font-black uppercase">
            <span className="grid size-10 place-items-center border-4 border-white bg-[#ffdd2d] text-black shadow-[5px_5px_0_#ff6b6b]">
              C
            </span>
            Cloudbox Drive
          </Link>
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs font-black uppercase">
            <span className="border-4 border-white bg-[#57d68d] px-3 py-2 text-black">
              {listing.stats.files} files
            </span>
            <span className="border-4 border-white bg-[#8fd3ff] px-3 py-2 text-black">
              {listing.stats.folders} folders
            </span>
            <span className="border-4 border-white bg-[#ffdd2d] px-3 py-2 text-black">
              {formatBytes(listing.stats.bytes)}
            </span>
            <button
              className="border-4 border-white bg-[#ff6b6b] px-3 py-2 text-black"
              onClick={() => void logout()}
              type="button"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl gap-5 px-5 py-6 sm:px-8 lg:grid-cols-[320px_1fr]">
        <aside className="space-y-5">
          <form onSubmit={handleUpload} className="border-4 border-black bg-white p-4 shadow-[7px_7px_0_#000]">
            <h2 className="text-2xl font-black">Upload</h2>
            <p className="mt-2 font-bold leading-6">Drop new files into the current folder.</p>
            <label className="mt-4 flex min-h-28 cursor-pointer items-center justify-center border-4 border-dashed border-black bg-[#8fd3ff] p-4 text-center font-mono text-xs font-black uppercase">
              {uploadLabel}
              <input
                ref={fileInputRef}
                className="sr-only"
                multiple
                name="files"
                onChange={(event) => {
                  const files = event.currentTarget.files;

                  if (!files || files.length === 0) {
                    setUploadLabel("Choose files");
                    return;
                  }

                  setUploadLabel(files.length === 1 ? files[0]?.name ?? "1 file" : `${files.length} files selected`);
                }}
                type="file"
              />
            </label>
            <button disabled={busy} className="brutal-button mt-4 w-full bg-[#ffdd2d]" type="submit">
              Upload files
            </button>
          </form>

          <form onSubmit={handleCreateFolder} className="border-4 border-black bg-[#ffdd2d] p-4 shadow-[7px_7px_0_#000]">
            <h2 className="text-2xl font-black">New folder</h2>
            <input
              className="mt-4 w-full border-4 border-black bg-white px-3 py-3 font-bold outline-none focus:bg-[#f6f0df]"
              onChange={(event) => setFolderName(event.target.value)}
              placeholder="project-assets"
              type="text"
              value={folderName}
            />
            <button disabled={busy} className="brutal-button mt-4 w-full bg-white" type="submit">
              Create folder
            </button>
          </form>

          <div className="border-4 border-black bg-[#57d68d] p-4 shadow-[7px_7px_0_#000]">
            <p className="font-mono text-xs font-black uppercase">Status</p>
            <p className="mt-2 break-words text-lg font-black">{loading ? "Loading..." : status}</p>
          </div>
        </aside>

        <section className="border-4 border-black bg-white shadow-[10px_10px_0_#000]">
          <div className="border-b-4 border-black bg-[#8fd3ff] p-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="font-mono text-xs font-black uppercase">Current folder</p>
                <h1 className="break-all text-3xl font-black sm:text-4xl">
                  /{listing.path || "home"}
                </h1>
              </div>
              <button className="brutal-button bg-white" disabled={loading} onClick={() => void loadPath(listing.path)} type="button">
                Refresh
              </button>
            </div>
            <nav className="mt-4 flex flex-wrap gap-2">
              {listing.breadcrumbs.map((crumb) => (
                <button
                  className="border-2 border-black bg-white px-3 py-2 font-mono text-xs font-black uppercase shadow-[3px_3px_0_#000]"
                  key={crumb.path}
                  onClick={() => setCurrentPath(crumb.path)}
                  type="button"
                >
                  {crumb.name}
                </button>
              ))}
            </nav>
          </div>

          {loading ? (
            <div className="p-8 text-2xl font-black">Loading your drive...</div>
          ) : totalItems === 0 ? (
            <div className="p-8">
              <div className="border-4 border-black bg-[#f6f0df] p-8 text-center">
                <p className="text-3xl font-black">This folder is empty.</p>
                <p className="mt-3 font-bold">Upload a file or create a folder to start filling Cloudbox.</p>
              </div>
            </div>
          ) : (
            <div className="divide-y-4 divide-black">
              {listing.entries.map((entry) => (
                <article
                  className="grid gap-4 p-4 sm:grid-cols-[1fr_auto] sm:items-center"
                  key={entry.path}
                >
                  <button
                    className="flex min-w-0 items-center gap-4 text-left"
                    disabled={entry.type === "file"}
                    onClick={() => entry.type === "folder" && setCurrentPath(entry.path)}
                    type="button"
                  >
                    <span className={`grid size-14 shrink-0 place-items-center border-4 border-black font-mono text-xs font-black uppercase ${entry.type === "folder" ? "bg-[#ffdd2d]" : "bg-[#f6f0df]"}`}>
                      {entry.type === "folder" ? "DIR" : entry.extension || "FILE"}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-xl font-black">{entry.name}</span>
                      <span className="font-mono text-xs font-bold uppercase">
                        {entry.type === "folder" ? "Folder" : formatBytes(entry.size)} · {formatDate(entry.modifiedAt)}
                      </span>
                    </span>
                  </button>

                  <div className="flex flex-wrap gap-2 sm:justify-end">
                    {entry.type === "file" ? (
                      <a
                        className="border-4 border-black bg-[#57d68d] px-3 py-2 font-mono text-xs font-black uppercase shadow-[4px_4px_0_#000]"
                        href={`/api/files/download?path=${encodeURIComponent(entry.path)}`}
                      >
                        Download
                      </a>
                    ) : (
                      <button
                        className="border-4 border-black bg-[#8fd3ff] px-3 py-2 font-mono text-xs font-black uppercase shadow-[4px_4px_0_#000]"
                        onClick={() => setCurrentPath(entry.path)}
                        type="button"
                      >
                        Open
                      </button>
                    )}
                    <button
                      className="border-4 border-black bg-[#ff6b6b] px-3 py-2 font-mono text-xs font-black uppercase shadow-[4px_4px_0_#000]"
                      disabled={busy}
                      onClick={() => void deleteEntry(entry)}
                      type="button"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

function formatBytes(bytes: number) {
  if (bytes === 0) return "0 B";

  const units = ["B", "KB", "MB", "GB", "TB"];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exponent;

  return `${value.toFixed(value >= 10 || exponent === 0 ? 0 : 1)} ${units[exponent]}`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}
