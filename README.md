# Wedding Invitation Collection

This folder contains the central demo gallery and Demo 1–13 invitation editions.

## Preview locally

Open `index.html` directly in a browser, or run:

```powershell
npx serve .
```

Then open `http://localhost:3000`.

## Deploy to Vercel

### Option 1: Vercel dashboard

1. Push this folder to a GitHub repository.
2. Import the repository at https://vercel.com/new.
3. Keep the project root as this directory.
4. Use these settings:
   - Framework Preset: `Other`
   - Build Command: leave empty
   - Output Directory: `.`
5. Deploy.

### Option 2: Vercel CLI

```powershell
npm install -g vercel
cd "C:\wedding design"
vercel login
vercel
vercel --prod
```

The root `index.html` becomes the gallery homepage. Vercel serves all local assets and demo folders without a build step.

