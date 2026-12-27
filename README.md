# K57Forge

**[k57forge.vercel.app](https://k57forge.vercel.app)**

**Discover. Customize. Build.** An open-source library of 48 experimental interface parts, with a Studio to change them in the browser and take the source with you.

![The K57Forge homepage: a brushed steel plate that glows where the pointer heats it](public/og.png)

## What is in it

- **Library**: 48 items in 7 categories: components, blocks, backgrounds, motion, typography, experimental and templates. Search, filter by framework, technology or effect, and keep favourites.
- **Studio**: change colours, sizes, timing and text next to a live preview. Every setting is stored in the link, so you can share a version by copying the address.
- **Exports**: React with TypeScript, HTML that runs without a build step, the shadcn CLI, a zip with setup notes, or a prompt for a coding assistant.

There is no account, database or tracking. Favourites stay in your browser.

## Use an item

Copy the code from any item page, or install it with the shadcn CLI:

```bash
npx shadcn@latest add https://k57forge.vercel.app/r/peel-card.json
```

Items need React 19 and Tailwind CSS 4. Each is one file with no imports from this project. Some use `motion`, `three` or `@react-three/fiber`, and the item page lists what to install.

## Run it yourself

You need Node 22 or newer.

```bash
git clone https://github.com/MinhPhuongK57/K57Forge.git
cd K57Forge
npm install
npm run dev
```

Open http://localhost:3000. No environment variables are needed. Set `NEXT_PUBLIC_SITE_URL` when you host your own copy, so that install commands and the sitemap use your address. On Vercel this is filled in for you.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site for development |
| `npm run build` and `npm start` | Builds and serves the production site |
| `npm run check` | Lint, types, unit tests and build |
| `npm run test:e2e` | Browser tests against the built site |
| `npm run check:exports` | Installs every item in a fresh Vite project, then builds and renders it |
| `npm run check:privacy` | Looks for secrets and personal paths in files, history and built assets |
| `npm run posters -- slug` | Retakes an item's still image, with the site running |

The browser commands need Chromium once: `npx playwright install chromium`. To use your installed Chrome instead, set `PW_CHANNEL=chrome`.

## How it works

```
registry/<category>/<slug>.tsx    the component, exactly as people copy it
registry/<category>/<slug>.json   its name, tags and which props the Studio shows
scripts/build-registry.mjs        validates both and writes the catalogue and /r/*.json
src/lib/export.ts                 writes your Studio values into the source
src/app                           the site
```

The default values in a component's signature are the only copy of those values. The Studio reads them from there and exports write them back there, so the preview and the code cannot disagree.

Previews run in sandboxed frames with no access to the site around them. The library shows still images and starts a live preview only for the item you point at.

## Contributing

New items are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

[MIT](LICENSE), for the site and every item. Third-party software and fonts are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
