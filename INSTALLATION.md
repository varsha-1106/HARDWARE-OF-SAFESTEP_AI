# Installation & Deployment Guide

## Prerequisites

- **Node.js:** v18+ or v20+ (tested on Node v26.13.1 and npm 11.20.0)
- **Browser:** Modern Chromium, Firefox, Edge, or Safari (WebGL recommended for 3D views; automatic 2D SVG fallback activates if WebGL is unavailable).

## Local Installation

```bash
cd hardware
npm install
```

## Run Locally (Development Server)

```bash
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

## TypeScript, Lint & Unit Tests

```bash
npx tsc -b --noEmit
npm run lint
npm test
```

## Production Build

```bash
npm run build
npm run preview
```

## Deploying to Vercel

This project includes `vercel.json` with SPA fallback rewrites so all client-side routes (`/shoe-explorer`, `/walking-simulation`, etc.) work on page refresh.

1. Push the repository to GitHub / GitLab / Bitbucket (or use the Vercel CLI).
2. Import the project in Vercel:
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Deploy — no external paid APIs or environment variables are required.
