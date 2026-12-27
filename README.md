<div align="center">

# K57Forge

**Discover. Customize. Build.**

An open-source library of 48 experimental interface parts, with a Studio to change them in the browser and take the source with you.

[![CI](https://github.com/minhphuongk57/K57Forge/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/minhphuongk57/K57Forge/actions/workflows/ci.yml) [![Licence: MIT](https://img.shields.io/badge/licence-MIT-3b5bdb)](LICENSE)

[Website](https://k57forge.vercel.app) · [Library](https://k57forge.vercel.app/library) · [Studio](https://k57forge.vercel.app/studio/magnetic-button) · [Docs](https://k57forge.vercel.app/docs/start) · [Contributing](CONTRIBUTING.md)

<a href="https://k57forge.vercel.app"><img src=".github/images/home.webp" alt="The K57Forge homepage, with a brushed steel plate that glows where the pointer heats it"></a>

</div>

## Features

- **Live library.** Search 48 items, filter them by framework, technology or effect, and keep favourites. Point at an item to see it run.
- **Studio.** Change colours, sizes, timing and text beside a live preview. Your settings are stored in the link, so copying the address shares your version.
- **Source you own.** Each item is one file with no imports from this project, so there is no K57Forge package to install or update.
- **Five ways out.** Copy React with TypeScript, take HTML that needs no build step, use the shadcn CLI, download a zip, or copy a prompt for a coding assistant.
- **Accessible by default.** Items work with a keyboard and respect the reduced motion setting.
- **Private.** No account, no database and no tracking. Favourites stay in your browser.

## Gallery

<table>
  <tr>
    <td width="25%"><a href="https://k57forge.vercel.app/library/cloth-flag"><img src="public/posters/cloth-flag.webp" alt="Cloth Flag"></a><br><sub>Cloth Flag</sub></td>
    <td width="25%"><a href="https://k57forge.vercel.app/library/matcap-knot"><img src="public/posters/matcap-knot.webp" alt="Matcap Knot"></a><br><sub>Matcap Knot</sub></td>
    <td width="25%"><a href="https://k57forge.vercel.app/library/mercury-drops"><img src="public/posters/mercury-drops.webp" alt="Mercury Drops"></a><br><sub>Mercury Drops</sub></td>
    <td width="25%"><a href="https://k57forge.vercel.app/library/curtain-aurora"><img src="public/posters/curtain-aurora.webp" alt="Curtain Aurora"></a><br><sub>Curtain Aurora</sub></td>
  </tr>
  <tr>
    <td width="25%"><a href="https://k57forge.vercel.app/library/split-flap"><img src="public/posters/split-flap.webp" alt="Split Flap"></a><br><sub>Split Flap</sub></td>
    <td width="25%"><a href="https://k57forge.vercel.app/library/receipt-pricing"><img src="public/posters/receipt-pricing.webp" alt="Receipt Pricing"></a><br><sub>Receipt Pricing</sub></td>
    <td width="25%"><a href="https://k57forge.vercel.app/library/folder-tabs"><img src="public/posters/folder-tabs.webp" alt="Folder Tabs"></a><br><sub>Folder Tabs</sub></td>
    <td width="25%"><a href="https://k57forge.vercel.app/library/contour-field"><img src="public/posters/contour-field.webp" alt="Contour Field"></a><br><sub>Contour Field</sub></td>
  </tr>
  <tr>
    <td width="25%"><a href="https://k57forge.vercel.app/library/lamp-store"><img src="public/posters/lamp-store.webp" alt="Lamp Store"></a><br><sub>Lamp Store</sub></td>
    <td width="25%"><a href="https://k57forge.vercel.app/library/exploded-view"><img src="public/posters/exploded-view.webp" alt="Exploded View"></a><br><sub>Exploded View</sub></td>
    <td width="25%"><a href="https://k57forge.vercel.app/library/ribbon-text"><img src="public/posters/ribbon-text.webp" alt="Ribbon Text"></a><br><sub>Ribbon Text</sub></td>
    <td width="25%"><a href="https://k57forge.vercel.app/library/misprint-hero"><img src="public/posters/misprint-hero.webp" alt="Misprint Hero"></a><br><sub>Misprint Hero</sub></td>
  </tr>
</table>

| Category | Items | Including |
| --- | --- | --- |
| [Components](https://k57forge.vercel.app/library?category=components) | 12 | Aperture Dialog, Folder Tabs, Folding Menu |
| [Blocks](https://k57forge.vercel.app/library?category=blocks) | 7 | Blinds Sign-in, Flat File Features, Marked Testimonials |
| [Backgrounds](https://k57forge.vercel.app/library?category=backgrounds) | 5 | Contour Field, Curtain Aurora, Ember Drift |
| [Motion](https://k57forge.vercel.app/library?category=motion) | 6 | Card Stack Scroll, Ink Wipe, Louvre Reveal |
| [Typography](https://k57forge.vercel.app/library?category=typography) | 6 | Cipher Link, Hinged Headline, Magazine Spread |
| [Experimental](https://k57forge.vercel.app/library?category=experimental) | 7 | Cloth Flag, Exploded View, Heat Plate |
| [Templates](https://k57forge.vercel.app/library?category=templates) | 5 | Contact Sheet Portfolio, Desk Homepage, Greenhouse Dashboard |

## Quick start

Add an item to a React 19 and Tailwind CSS 4 project with the shadcn CLI:

```bash
npx shadcn@latest add https://k57forge.vercel.app/r/folder-tabs.json
```

Then import it:

```tsx
import { FolderTabs } from "@/components/k57forge/folder-tabs";

export default function Page() {
  return <FolderTabs />;
}
```

You can also copy the code from any item page. Some items use `motion`, `three` or `@react-three/fiber`. The CLI installs these for you, and each item page lists them.

## Studio

<a href="https://k57forge.vercel.app/studio/heat-plate"><img src=".github/images/studio.webp" alt="The Studio, with a live preview above the generated code and controls for colour, type, surface and motion on the right"></a>

The code below the preview updates as you change settings, and every export uses the values you chose.

## Development

You need Node.js 22 or newer.

```bash
git clone https://github.com/minhphuongk57/K57Forge.git
cd K57Forge
npm install
npm run dev
```

Open http://localhost:3000. No environment variables are required.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production. `npm start` serves the result |
| `npm run check` | Lint, check types, run unit tests and build |
| `npm run test:e2e` | Run browser tests against the built site |
| `npm run check:exports` | Install every item in a new Vite project, then build and render it |
| `npm run check:privacy` | Look for secrets and personal data in files, Git history and built assets |

The browser commands need Chromium. Install it once with `npx playwright install chromium`.

### Project structure

```text
registry/     Items: one .tsx file and one .json description each
src/app/      Pages: library, Studio, docs and isolated previews
src/lib/      Export, search and storage
scripts/      Registry compiler and release checks
tests/ e2e/   Unit and browser tests
```

The default values in an item's code are the only copy of those values. The Studio reads them from there and exports write your changes back, so the preview and the code always match. Previews run in sandboxed frames that cannot reach the site around them.

### Host your own copy

The site is static and runs on any host that supports Next.js. Set `NEXT_PUBLIC_SITE_URL` to your address, so that install commands and the sitemap point to it. Vercel does this for you.

**Built with** Next.js, React, TypeScript, Tailwind CSS, Motion, three.js and React Three Fiber.

## Contributing

New items, fixes and ideas are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first. To report a security problem, use [private vulnerability reporting](https://github.com/minhphuongk57/K57Forge/security/advisories/new) instead of a public issue.

## Licence

K57Forge and all its items are published under the [MIT licence](LICENSE). Libraries and fonts by others are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
