# FORGE — RF/ASIC virtual design platform (starter)

A working Next.js starter for a browser-based chip design environment, styled in a dark,
data-dense "ops console" aesthetic (Palantir Gotham/Foundry-inspired), scoped to Synergy Labs'
AI-on-RF ASIC / tile-controller product line.

This is a **front-end prototype**: real-looking UI, a live-updating tile-array visualization,
a schematic view, a mock simulation view, and a BOM table — all with mock/local data, no backend
yet. It's meant as the visual and structural foundation you build the real product on top of.
See `BUILD_GUIDE.md` for the full path from this prototype to a production multi-user platform.

## Stack
- Next.js 16 (App Router) + TypeScript
- Tailwind CSS v4 (tokens defined in `app/globals.css`)
- IBM Plex Mono + Inter, self-hosted via `@fontsource` (no external font requests)
- lucide-react for icons

## Pages
- `/` — marketing/landing page with the live tile-array signature visual
- `/workspace` — the app shell: top command bar, left nav rail, main canvas
  (Schematic / Tile array / Simulation / BOM tabs), right inspector panel, bottom status bar

## Run locally
```bash
npm install
npm run dev
```
Visit http://localhost:3000

## Build
```bash
npm run build
npm run start
```

## Deploy
See `BUILD_GUIDE.md` § 8 for the full GitHub → Vercel deployment walkthrough.
Quick version:
```bash
git init && git add -A && git commit -m "init"
gh repo create forge-platform --private --source=. --push
```
Then import the repo at https://vercel.com/new — no config needed, Vercel auto-detects Next.js.
