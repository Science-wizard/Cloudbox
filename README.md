# Cloudbox

A self-hosted Dropbox-style file drive built with Next.js, Tailwind CSS, and GSAP.

Cloudbox includes a neo-brutalist landing page plus a protected single-user drive at `/drive`.

## Features

- Password-protected drive
- Local filesystem storage
- Folder listing with breadcrumbs
- Multi-file upload
- File download
- File and folder delete
- Storage stats
- Configurable storage root

## Getting Started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

The default development password is `cloudbox`. Change it in `.env.local` before exposing the app on your network.

## Configuration

```bash
CLOUDBOX_PASSWORD=change-this-password
CLOUDBOX_SESSION_TOKEN=change-this-long-random-session-token
CLOUDBOX_STORAGE_ROOT=./storage/drive
```

- `CLOUDBOX_PASSWORD`: login password for `/drive`
- `CLOUDBOX_SESSION_TOKEN`: cookie token used for the local session
- `CLOUDBOX_STORAGE_ROOT`: folder where uploaded files are stored

The default storage directory is `storage/drive`, which is ignored by git.

## Scripts

```bash
npm run dev
npm run lint
npm run build
npm run start
```

## Self Hosting Notes

Run Cloudbox behind a reverse proxy such as Nginx or Caddy with HTTPS enabled. For large uploads, raise your proxy body-size limit and point `CLOUDBOX_STORAGE_ROOT` at a persistent disk, NAS mount, or ZFS-backed folder.
