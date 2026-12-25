# Atelier Vivah — Wedding Invitation Collection (Demos 01–19)

Flagship interactive showcase and archive featuring 19 distinct, offline-first wedding invitation editions (**Demos 01–19**).

## Preview locally

Open `index.html` directly in a browser, or run:

```powershell
npx serve .
```

Then open `http://localhost:3000`.

## Highlights

- **Root Showcase (`index.html`, `showcase.css`, `showcase.js`):** Interactive **Atelier Vivah** showroom with floating fan deck, 8-edition Spotlight carousel, 4 curated craft collections, live keyword search, sort, Grid/List toggle, `#to-Guest-Name` personalization propagator, **Live Interactive Preview Studio** (`390` / `360` / `768` / `Full`), and **Side-by-Side Comparison Matrix** (up to 3 editions).
- **19 Standalone Editions:** Each folder (`demo 1` through `demo 19`) ships its own local fonts, vector ornaments, and artwork with zero build step and zero external CDN requirements.

## Deploy to Vercel

### Option 1: GitHub → Vercel (recommended)

1. Push changes to `origin main`.
2. Vercel auto-deploys from the repository root with:
   - Framework Preset: `Other`
   - Build Command: leave empty
   - Output Directory: `.`

### Option 2: Vercel CLI

```powershell
npm install -g vercel
cd "C:\wedding design"
vercel login
vercel --prod
```

The root `index.html` serves as the showcase homepage, and Vercel serves all local assets and demo folders directly without a build step (`vercel.json` sets security headers and preserves exact asset paths).
