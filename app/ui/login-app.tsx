"use client";

import { FormEvent, useState } from "react";

export default function LoginApp() {
  const [status, setStatus] = useState("Enter the local drive password.");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setStatus("Checking password...");

    const formData = new FormData(event.currentTarget);
    const response = await fetch("/api/auth", { method: "POST", body: formData });
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      setStatus(data.error ?? "Login failed.");
      setBusy(false);
      return;
    }

    const next = new URLSearchParams(window.location.search).get("next") ?? "/drive";
    window.location.href = next.startsWith("/") ? next : "/drive";
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#f6f0df] px-5 py-10 text-[#151515]">
      <section className="w-full max-w-xl border-4 border-black bg-white p-5 shadow-[12px_12px_0_#000]">
        <div className="border-4 border-black bg-[#151515] p-5 text-white">
          <p className="font-mono text-xs font-black uppercase text-[#ffdd2d]">Cloudbox auth</p>
          <h1 className="mt-2 text-4xl font-black leading-tight">Unlock your drive.</h1>
        </div>

        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <label className="block">
            <span className="font-mono text-xs font-black uppercase">Password</span>
            <input
              autoFocus
              className="mt-2 w-full border-4 border-black bg-[#f6f0df] px-4 py-4 text-lg font-black outline-none focus:bg-[#8fd3ff]"
              name="password"
              placeholder="cloudbox"
              type="password"
            />
          </label>

          <button className="brutal-button w-full bg-[#ffdd2d]" disabled={busy} type="submit">
            Login
          </button>
        </form>

        <p className="mt-5 border-4 border-black bg-[#57d68d] p-4 font-bold">
          {status}
        </p>
      </section>
    </main>
  );
}
