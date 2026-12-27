import Link from "next/link";
import type { ComponentType } from "react";
import { CopyButton } from "@/components/copy-button";
import type { DocSlug } from "@/lib/docs";
import { highlight, type CodeLang } from "@/lib/highlight";
import { items } from "@/lib/registry";
import { site } from "@/lib/site";

async function Code({ children, lang }: { children: string; lang: CodeLang }) {
  return (
    <div className="relative my-5 bg-surface">
      <div className="code overflow-x-auto" tabIndex={0} role="region" aria-label="Code example" dangerouslySetInnerHTML={{ __html: await highlight(children, lang) }} />
      <CopyButton text={children} className="absolute top-2.5 right-2.5 bg-surface px-2.5 py-1 text-sm hover:bg-raised" />
    </div>
  );
}

const example = items.find((i) => i.slug === "magnetic-button")!;

export const content: Record<DocSlug, ComponentType> = {
  start: () => (
    <>
      <p>K57Forge gives you source files, not a package. You copy a component into your project and it is yours: no version to track, and nothing to update unless you want to.</p>
      <h2>What you need</h2>
      <ul>
        <li>React 19</li>
        <li>Tailwind CSS 4</li>
        <li>For some items, <code>motion</code> or <code>three</code>. Each page lists what it imports.</li>
      </ul>
      <h2>Copy it by hand</h2>
      <ol>
        <li>Open an item in the <Link href="/library">library</Link> and choose the Code tab.</li>
        <li>Save the file as <code>components/k57forge/{example.slug}.tsx</code>.</li>
        <li>Install its dependencies, if it has any.</li>
      </ol>
      <Code lang="tsx">{`import { MagneticButton } from "@/components/k57forge/magnetic-button";

export default function Page() {
  return <MagneticButton label="Book a table" accent="#a4542c" />;
}`}</Code>
      <h2>Or use the shadcn CLI</h2>
      <p>Every item is published in the shadcn registry format, so the CLI can copy the file and install its dependencies in one step.</p>
      <Code lang="bash">{`npx shadcn@latest add ${site.url}/r/magnetic-button.json`}</Code>
      <h2>Without React</h2>
      <p>Items marked “HTML and CSS only” export as finished markup with no JavaScript. The others export as a page that loads React from a CDN, so you can try them without a build step. Both use the browser build of Tailwind, which is meant for trying things out. Compile your CSS before you go live.</p>
    </>
  ),
  studio: () => (
    <>
      <p>The <Link href="/studio/magnetic-button">Studio</Link> is where you change an item before you take it. Pick one on the left, adjust it on the right, and the code below stays in step.</p>
      <h2>What you see is what you export</h2>
      <p>Every control sets a prop. The preview receives your values as props, and the exported file has the same values written in as its defaults. Changed lines are marked in the code panel.</p>
      <h2>What you can take away</h2>
      <table>
        <tbody>
          <tr><th scope="row">React</th><td>The component, with your values as its defaults.</td></tr>
          <tr><th scope="row">Usage</th><td>The original component, with your values passed as props.</td></tr>
          <tr><th scope="row">HTML</th><td>A page that runs without a build step.</td></tr>
          <tr><th scope="row">Tokens</th><td>Your colours and sizes, as CSS variables or design token JSON.</td></tr>
          <tr><th scope="row">Prompt</th><td>Instructions for a coding agent, with the source included.</td></tr>
          <tr><th scope="row">.zip</th><td>All of the files above, except the prompt, with a readme and the licence.</td></tr>
        </tbody>
      </table>
      <h2>Share what you made</h2>
      <p>Your changes are kept in the address. Copy the share link and the other person opens the same item with the same values. Nothing is stored on a server.</p>
      <h2>Keyboard shortcuts</h2>
      <table>
        <tbody>
          <tr><th scope="row"><kbd>Ctrl K</kbd> or <kbd>⌘ K</kbd></th><td>Search and commands, on every page</td></tr>
          <tr><th scope="row"><kbd>/</kbd></th><td>Search, in the library</td></tr>
          <tr><th scope="row"><kbd>G</kbd> then <kbd>H</kbd>, <kbd>L</kbd>, <kbd>S</kbd> or <kbd>D</kbd></th><td>Go to home, library, Studio or docs</td></tr>
          <tr><th scope="row"><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd></th><td>Desktop, tablet or mobile preview</td></tr>
          <tr><th scope="row"><kbd>B</kbd></th><td>Light or dark background</td></tr>
          <tr><th scope="row"><kbd>P</kbd></th><td>Replay the item from the start</td></tr>
          <tr><th scope="row"><kbd>C</kbd></th><td>Show or hide the code panel</td></tr>
          <tr><th scope="row"><kbd>R</kbd></th><td>Reset to the defaults</td></tr>
        </tbody>
      </table>
    </>
  ),
  agents: () => (
    <>
      <p>If you work with Claude Code, Codex or another coding agent, the Prompt tab writes the request for you. It contains the source with your values, the install command, and rules that keep the agent from redesigning what you chose.</p>
      <p>The prompt comes from a fixed template that runs in your browser. No AI service is involved, and nothing you type leaves the page.</p>
      <h2>Let the agent fetch it</h2>
      <p>An agent with web access can also read an item straight from the registry:</p>
      <Code lang="bash">{`curl ${site.url}/r/registry.json          # every item\ncurl ${site.url}/r/magnetic-button.json   # one item, with source`}</Code>
    </>
  ),
  performance: () => (
    <>
      <h2>On this site</h2>
      <ul>
        <li>The gallery shows still images. A live preview starts only while you point at a card, and stops when you leave.</li>
        <li>Each preview runs in its own sandboxed document. It cannot read this site’s page or storage, and a crash stays inside it.</li>
        <li>three.js and Motion load only with items that use them.</li>
      </ul>
      <h2>In your project</h2>
      <ul>
        <li>Canvas, WebGL and 3D items stop drawing when they scroll out of view.</li>
        <li>Shaders are capped at 1.5 device pixels, because sharper soft shapes cost more and look the same.</li>
        <li>Use one WebGL background per page. Browsers limit how many can run at once.</li>
        <li>Load heavy items on demand, as below.</li>
      </ul>
      <Code lang="tsx">{`import dynamic from "next/dynamic";

const MatcapKnot = dynamic(
  () => import("@/components/k57forge/matcap-knot").then((m) => m.MatcapKnot),
  { ssr: false },
);`}</Code>
      <h2>Accessibility</h2>
      <p>Controls are native elements or follow the ARIA pattern for their role, and they work with a keyboard. Decorative layers are hidden from screen readers. Every animated item respects the reduced motion setting. Each page says exactly how.</p>
      <p>Your colours are your responsibility. The Studio does not stop you from picking an unreadable pair.</p>
    </>
  ),
  registry: () => (
    <>
      <p>An item is two files with the same name, in the folder of its category:</p>
      <Code lang="bash">{`registry/components/magnetic-button.tsx    # the component\nregistry/components/magnetic-button.json   # everything else`}</Code>
      <p>The JSON file describes the item and its controls:</p>
      <Code lang="json">{`{
  "name": "Magnetic Button",
  "kind": "button",
  "description": "Leans toward the pointer…",
  "tags": ["button", "cta"],
  "tech": ["react", "css"],
  "effects": ["hover", "cursor"],
  "a11y": "Native button…",
  "controls": [
    { "prop": "accent", "label": "Fill", "type": "color", "group": "color" },
    { "prop": "radius", "label": "Radius", "type": "range", "group": "surface", "min": 0, "max": 60, "step": 1, "unit": "px" }
  ]
}`}</Code>
      <p>Default values are not repeated there. They are read from the component’s signature, which is also where the Studio writes yours. Dependencies are read from the imports. That leaves one place for each fact.</p>
      <h2>Fields</h2>
      <table>
        <tbody>
          <tr><th scope="row"><code>tech</code></th><td>css, react, motion, canvas, webgl, three, svg</td></tr>
          <tr><th scope="row"><code>effects</code></th><td>hover, cursor, scroll, drag, press, ambient, entrance, 3d, none</td></tr>
          <tr><th scope="row"><code>layout</code></th><td>How the preview places the item: center, top, low, wide, fill or scroll</td></tr>
          <tr><th scope="row"><code>stage</code></th><td>light or dark preview background</td></tr>
          <tr><th scope="row"><code>static</code></th><td>true if it needs no JavaScript. The build checks this.</td></tr>
          <tr><th scope="row"><code>controls[].type</code></th><td>color, range, text, select, boolean</td></tr>
          <tr><th scope="row"><code>controls[].group</code></th><td>content, color, type, layout, surface, motion</td></tr>
          <tr><th scope="row"><code>credits</code></th><td>Fonts or other third-party work, with licence and link</td></tr>
        </tbody>
      </table>
    </>
  ),
  contributing: () => (
    <>
      <p>New items are welcome. We look for one clear idea that the library does not have yet, carried through to the details.</p>
      <h2>Set up</h2>
      <Code lang="bash">{`git clone ${site.repository}.git\ncd K57Forge\nnpm install\nnpm run dev`}</Code>
      <h2>Rules for the component file</h2>
      <ul>
        <li>One file. Import only from npm, never from this project.</li>
        <li>Export a named function that matches the file name, such as <code>PeelCard</code> in <code>peel-card.tsx</code>.</li>
        <li>Destructure props in the signature, one per line, with plain values as defaults.</li>
        <li>Work with a keyboard, and respect reduced motion.</li>
        <li>Stop timers and animation frames when unmounted, and when out of view.</li>
        <li>Write it yourself, or make sure its licence allows redistribution under MIT, and credit it.</li>
      </ul>
      <h2>Before you open a pull request</h2>
      <Code lang="bash">{`npm run posters -- your-item   # takes the still image\nnpm run check                  # lint, types, tests, build`}</Code>
      <p>The full guide is in <a href={`${site.repository}/blob/main/CONTRIBUTING.md`}>CONTRIBUTING.md</a>.</p>
    </>
  ),
  licences: () => (
    <>
      <p>K57Forge and every item in it are published under the MIT licence. Use them in commercial and closed-source work. Keep the licence text if you redistribute the source itself, for example in another component library.</p>
      <h2>Libraries that items import</h2>
      <table>
        <tbody>
          <tr><th scope="row">React</th><td>MIT</td></tr>
          <tr><th scope="row">Motion</th><td>MIT</td></tr>
          <tr><th scope="row">three.js</th><td>MIT</td></tr>
          <tr><th scope="row">React Three Fiber</th><td>MIT</td></tr>
          <tr><th scope="row">Tailwind CSS</th><td>MIT</td></tr>
        </tbody>
      </table>
      <h2>Fonts</h2>
      <p>This site uses Anybody, Instrument Sans and JetBrains Mono, all under the SIL Open Font Licence 1.1. Width Wave loads Anybody from Google Fonts. Other items use whatever font your page has.</p>
      <h2>Why there is no GSAP</h2>
      <p>GSAP is free, but its licence limits use in tools for building animations visually. The Studio comes close to that, so we use Motion and browser APIs instead.</p>
    </>
  ),
};
