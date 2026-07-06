"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const files = [
  { name: "family-archive.zip", size: "12.4 GB", status: "Pinned", tone: "bg-[#ffdd2d]" },
  { name: "client-contract.pdf", size: "2.8 MB", status: "Shared", tone: "bg-[#ff6b6b]" },
  { name: "linux-isos", size: "184 GB", status: "LAN fast", tone: "bg-[#57d68d]" },
  { name: "tax-2026.xlsx", size: "640 KB", status: "Encrypted", tone: "bg-[#8fd3ff]" },
];

const features = [
  ["Object storage ready", "Point Cloudbox at MinIO, S3, Backblaze, or a plain mounted disk."],
  ["Invite links", "Expiring public links, password gates, and per-folder access controls."],
  ["Version history", "Restore overwritten files without digging through server snapshots."],
  ["Device sync", "Desktop, phone, and browser sessions all see the same source of truth."],
];

const network = [
  ["WAN", "Cloudflare DNS", "A/AAAA records and optional tunnel for homes without clean ingress."],
  ["Edge", "Nginx reverse proxy", "TLS termination, upload limits, Brotli, and HTTP/2."],
  ["App", "Next.js Cloudbox", "Auth, file index, share tokens, previews, and admin console."],
  ["Storage", "MinIO + ZFS", "Erasure-friendly object store on top of snapshots and scrubs."],
];

export default function CloudboxLanding() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!rootRef.current) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      gsap.set(".gsap-pop", { y: reduceMotion ? 0 : 28, opacity: reduceMotion ? 1 : 0 });
      gsap.set(".gsap-orbit", { rotate: reduceMotion ? 0 : -4 });

      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .to(".gsap-pop", {
          y: 0,
          opacity: 1,
          duration: reduceMotion ? 0 : 0.85,
          stagger: reduceMotion ? 0 : 0.08,
        })
        .to(
          ".gsap-file",
          {
            x: 0,
            opacity: 1,
            duration: reduceMotion ? 0 : 0.5,
            stagger: reduceMotion ? 0 : 0.06,
          },
          reduceMotion ? 0 : "-=0.45",
        );

      if (!reduceMotion) {
        gsap.to(".gsap-orbit", {
          rotate: 4,
          y: -8,
          duration: 2.8,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
        gsap.to(".gsap-packet", {
          xPercent: 310,
          duration: 1.8,
          repeat: -1,
          ease: "power1.inOut",
          stagger: 0.22,
        });
      }
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <main ref={rootRef} className="min-h-screen overflow-hidden bg-[#f6f0df] text-[#151515]">
      <section className="relative border-b-4 border-black bg-[linear-gradient(90deg,rgba(0,0,0,.07)_1px,transparent_1px),linear-gradient(rgba(0,0,0,.07)_1px,transparent_1px)] bg-[size:28px_28px]">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <a href="#" className="gsap-pop flex items-center gap-3 font-mono text-lg font-black uppercase">
            <span className="grid size-10 place-items-center border-4 border-black bg-[#ffdd2d] shadow-[5px_5px_0_#000]">
              C
            </span>
            Cloudbox
          </a>
          <div className="gsap-pop hidden items-center gap-2 font-mono text-xs font-bold uppercase md:flex">
            <a className="brutal-link" href="#network">Network</a>
            <a className="brutal-link" href="#features">Features</a>
            <a className="brutal-link" href="#deploy">Deploy</a>
          </div>
          <a
            href="/drive"
            className="gsap-pop border-4 border-black bg-[#151515] px-4 py-3 font-mono text-xs font-black uppercase text-white shadow-[5px_5px_0_#ff6b6b] transition-transform hover:-translate-y-0.5"
          >
            Open Drive
          </a>
        </nav>

        <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-12 pt-8 sm:px-8 lg:grid-cols-[0.92fr_1.08fr] lg:items-end lg:pb-16 lg:pt-16">
          <div className="max-w-3xl">
            <p className="gsap-pop mb-5 inline-flex border-4 border-black bg-[#8fd3ff] px-3 py-2 font-mono text-xs font-black uppercase shadow-[5px_5px_0_#000]">
              Third project energy, production instincts
            </p>
            <h1 className="gsap-pop max-w-4xl text-5xl font-black leading-[0.95] sm:text-7xl lg:text-8xl">
              Your own Dropbox, running on your own metal.
            </h1>
            <p className="gsap-pop mt-6 max-w-2xl text-lg font-bold leading-8 sm:text-xl">
              Cloudbox is a self-hosted file hub built with Next.js, Tailwind, and a backup-friendly
              storage layer. Sync folders, share links, preview files, and keep the boring-important
              network plumbing visible.
            </p>
            <div className="gsap-pop mt-8 flex flex-col gap-3 sm:flex-row">
              <a className="brutal-button bg-[#ffdd2d]" href="/drive">Open Cloudbox</a>
              <a className="brutal-button bg-white" href="#features">Explore UI</a>
            </div>
          </div>

          <div className="gsap-pop relative">
            <div className="gsap-orbit absolute -right-5 -top-7 hidden rotate-3 border-4 border-black bg-[#57d68d] px-5 py-4 font-mono text-sm font-black uppercase shadow-[7px_7px_0_#000] sm:block">
              1.8 GB/s LAN burst
            </div>
            <div className="border-4 border-black bg-white p-4 shadow-[12px_12px_0_#000]">
              <div className="mb-4 flex items-center justify-between border-4 border-black bg-[#151515] px-4 py-3 text-white">
                <div>
                  <p className="font-mono text-xs font-black uppercase text-[#ffdd2d]">Admin console</p>
                  <h2 className="text-2xl font-black">Cloudbox Drive</h2>
                </div>
                <div className="border-4 border-white bg-[#ff6b6b] px-3 py-2 font-mono text-xs font-black uppercase text-black">
                  Live
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-[1fr_.72fr]">
                <div className="border-4 border-black bg-[#f6f0df] p-3">
                  <div className="mb-3 flex items-center justify-between font-mono text-xs font-black uppercase">
                    <span>Recent files</span>
                    <span>82% used</span>
                  </div>
                  <div className="space-y-3">
                    {files.map((file, index) => (
                      <div
                        className="gsap-file flex translate-x-8 items-center justify-between border-4 border-black bg-white p-3 opacity-0 shadow-[4px_4px_0_#000]"
                        key={file.name}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className={`grid size-11 shrink-0 place-items-center border-4 border-black ${file.tone} font-mono text-xs font-black`}>
                            {index + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-black sm:text-base">{file.name}</p>
                            <p className="font-mono text-xs font-bold uppercase">{file.size}</p>
                          </div>
                        </div>
                        <span className="ml-3 hidden border-2 border-black bg-[#8fd3ff] px-2 py-1 font-mono text-[10px] font-black uppercase sm:inline">
                          {file.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid gap-4">
                  <div className="border-4 border-black bg-[#ffdd2d] p-4 shadow-[4px_4px_0_#000]">
                    <p className="font-mono text-xs font-black uppercase">Storage pool</p>
                    <p className="mt-2 text-4xl font-black">24 TB</p>
                    <div className="mt-4 h-5 border-4 border-black bg-white">
                      <div className="h-full w-[68%] bg-[#57d68d]" />
                    </div>
                  </div>
                  <div className="border-4 border-black bg-[#8fd3ff] p-4 shadow-[4px_4px_0_#000]">
                    <p className="font-mono text-xs font-black uppercase">Share link</p>
                    <p className="mt-2 break-all font-mono text-sm font-black">cloud.box/s/q4-audit</p>
                    <p className="mt-4 inline-block border-2 border-black bg-white px-2 py-1 font-mono text-[10px] font-black uppercase">
                      Expires in 48h
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="network" className="border-b-4 border-black bg-[#151515] px-5 py-16 text-white sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs font-black uppercase text-[#ffdd2d]">Networking receipts</p>
              <h2 className="mt-2 max-w-3xl text-4xl font-black leading-tight sm:text-5xl">
                Not just uploads. A whole route from browser to disk.
              </h2>
            </div>
            <p className="max-w-md font-bold leading-7 text-white/80">
              The landing page shows the infrastructure story: DNS, edge proxy, TLS, app services,
              object storage, and snapshot-safe disks.
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-4">
            {network.map(([label, title, copy], index) => (
              <article className="relative border-4 border-white bg-[#f6f0df] p-5 text-black shadow-[7px_7px_0_#ffdd2d]" key={label}>
                <div className="mb-5 flex items-center justify-between">
                  <span className="border-4 border-black bg-[#ff6b6b] px-3 py-2 font-mono text-xs font-black uppercase">
                    {label}
                  </span>
                  <span className="font-mono text-3xl font-black">0{index + 1}</span>
                </div>
                <h3 className="text-2xl font-black">{title}</h3>
                <p className="mt-3 font-bold leading-7">{copy}</p>
                {index < network.length - 1 ? (
                  <div className="mt-6 h-4 border-4 border-black bg-white">
                    <span className="gsap-packet block size-2 bg-[#57d68d]" />
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="border-b-4 border-black bg-[#8fd3ff] px-5 py-16 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[.82fr_1.18fr]">
          <div>
            <p className="font-mono text-xs font-black uppercase">What it can do</p>
            <h2 className="mt-2 text-4xl font-black leading-tight sm:text-5xl">
              A file app that respects your homelab.
            </h2>
            <p className="mt-5 font-bold leading-8">
              The style is intentionally loud, but the product thinking is practical: small teams,
              family storage, project archives, and private media libraries.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {features.map(([title, copy]) => (
              <article className="border-4 border-black bg-white p-5 shadow-[7px_7px_0_#000]" key={title}>
                <h3 className="text-2xl font-black">{title}</h3>
                <p className="mt-3 font-bold leading-7">{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="deploy" className="bg-[#ffdd2d] px-5 py-16 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[1fr_.9fr] lg:items-center">
          <div>
            <p className="font-mono text-xs font-black uppercase">Deploy path</p>
            <h2 className="mt-2 max-w-3xl text-4xl font-black leading-tight sm:text-6xl">
              Docker compose, env file, reverse proxy, done.
            </h2>
          </div>
          <div className="border-4 border-black bg-[#151515] p-5 font-mono text-sm font-black leading-8 text-[#57d68d] shadow-[10px_10px_0_#000]">
            <p>$ docker compose up -d</p>
            <p>$ cloudbox migrate</p>
            <p>$ cloudbox users invite you@home</p>
            <p className="text-[#ffdd2d]">HTTPS 200 /sync /share /admin</p>
          </div>
        </div>
      </section>
    </main>
  );
}
