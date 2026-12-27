# Contributing

We look for items built on one clear idea that the library does not have yet, carried through to the details. A recoloured version of an existing item belongs in the Studio, not in the library.

## Add an item

1. Create `registry/<category>/<slug>.tsx` and `registry/<category>/<slug>.json`. Copy a neighbour, such as `registry/components/peel-card`, to see the shape of both.
2. Run `npm run dev` and open `/studio/<slug>`. The registry script says what is wrong if a file does not fit. Run `npm run registry` after changing the JSON.
3. With the site still running, take the still image: `npm run posters -- <slug>`.
4. Run `npm run check`, then `npm run test:e2e` and `npm run check:exports`.

### The component file

- One file. Import only from `react`, `motion/react`, `three` or `@react-three/fiber`. Ask in an issue before adding another package.
- Export a named function that matches the file name: `PeelCard` in `peel-card.tsx`.
- Destructure props in the signature, one per line, with plain values as defaults. The Studio reads and rewrites these lines.
- Make it work with a keyboard and a touch screen, and respect `prefers-reduced-motion`.
- Stop timers and animation frames when the component unmounts or leaves the view.
- Use text contrast of at least 4.5 to 1 with the default colours.

### Licences

Write it yourself, or make sure its licence allows redistribution under MIT, and add the source to `credits` in the JSON file. Do not copy from commercial kits, or from libraries that forbid redistribution. GSAP is not accepted, because its licence limits use in visual animation tools.

## Report a bug

Open an issue with the item name, your browser, and what you expected. A Studio link includes your settings.

For a security problem, use **Report a vulnerability** on the repository's Security tab instead of a public issue.

## Pull requests

Keep each one to a single change, and use a [Conventional Commits](https://www.conventionalcommits.org) title such as `feat: add folding menu`. By contributing you agree that your work is published under the MIT licence.
