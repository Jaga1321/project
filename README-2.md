# Provenance — Fake Product Identification through Blockchain

An interactive demo of a supply-chain product-authentication system, originally
built as smart contracts (`Migrations.sol`, `Product.sol`) with a web3.js
front end. This version reimplements the contract's logic in React so it runs
as a normal website — no wallet, node, or gas required — while keeping the
same manufacturer → seller → consumer flow.

## Run it locally

```bash
npm install
npm run dev
```

Then open the local URL it prints (usually `http://localhost:5173`).

## Build for production

```bash
npm run build
```

This outputs a static site to `dist/`, which you can deploy anywhere that
serves static files.

## Deploy for free

### Option A — Vercel (recommended)
1. Push this folder to a GitHub repository.
2. Go to [vercel.com](https://vercel.com) and sign in with GitHub.
3. Click **Add New → Project**, select your repo.
4. Vercel auto-detects Vite — click **Deploy**.
5. You get a live URL (e.g. `provenance.vercel.app`), and it redeploys
   automatically every time you push to GitHub.

### Option B — Netlify
1. Push this folder to GitHub.
2. Go to [netlify.com](https://netlify.com), **Add new site → Import an
   existing project**, connect your repo.
3. Build command: `npm run build`, publish directory: `dist`.
4. Deploy.

### Option C — GitHub Pages
1. `npm install --save-dev gh-pages`
2. Add to `package.json` scripts: `"deploy": "vite build && gh-pages -d dist"`
3. Set `base: '/your-repo-name/'` in `vite.config.js`.
4. Run `npm run deploy`.

## Project structure

```
provenance-app/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── main.jsx     # React entry point
    ├── App.jsx      # The whole application
    └── index.css    # Tailwind imports
```

## Note on the original contract

`Product.sol`'s `querySellersList` function has an unclosed brace in the
nested loop — fix that before submitting the raw Solidity for grading if
this is for a final year project.
