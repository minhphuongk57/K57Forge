// Takes the still image of each item. Needs a running site: npm run build && npm start
//   npm run posters                 every item
//   npm run posters -- slug slug    only these
// PW_CHANNEL=chrome uses your installed Chrome instead of the one Playwright downloads.
import { mkdirSync, readFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const only = process.argv.slice(2);
const items = JSON.parse(readFileSync("src/generated/registry.json", "utf8")).filter((i) => !only.length || only.includes(i.slug));
mkdirSync("public/posters", { recursive: true });

/** Items that only show themselves in use get a small gesture first. */
const gestures = {
  open: async (page) => page.locator("button").first().click(),
  hover: async (page) => page.locator("[tabindex='0']").first().hover(),
  "click-mid": async (page) => page.locator("button").nth(1).click(),
  settle: async (page) => page.waitForTimeout(5000),
  scroll: async (page) => page.evaluate(() => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * 0.8)),
  wave: async (page) => page.mouse.move(400, 660, { steps: 4 }),
  sweep: async (page) => {
    for (let i = 0; i <= 36; i++) {
      await page.mouse.move(130 + i * 20, 380 + Math.sin(i / 4) * 210);
      await page.waitForTimeout(14);
    }
  },
};

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const queue = [...items];
const failures = [];

async function worker() {
  const wide = await browser.newPage({ viewport: { width: 960, height: 720 }, deviceScaleFactor: 1 });
  const near = await browser.newPage({ viewport: { width: 640, height: 480 }, deviceScaleFactor: 1.5 });
  const errors = [];
  for (const page of [wide, near]) {
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  }
  for (let item = queue.shift(); item; item = queue.shift()) {
    errors.length = 0;
    try {
      // Same rule as cardViewport in src/lib/registry.ts.
      const small = ["center", "top", "low"].includes(item.layout) && item.category !== "typography";
      const page = small ? near : wide;
      await page.goto(`${base}/preview/${item.slug}`);
      await page.waitForSelector("[data-ready]", { timeout: 15000 });
      if (item.layout === "scroll") await page.evaluate(() => scrollTo(0, document.body.scrollHeight / 2 - innerHeight / 2));
      await page.waitForTimeout(item.poster === "click-mid" ? 600 : 2400);
      if (item.poster) {
        await gestures[item.poster](page);
        await page.waitForTimeout({ "click-mid": 380, sweep: 60 }[item.poster] ?? 900);
      }
      const png = await page.screenshot({ timeout: 20000 });
      await sharp(png).webp({ quality: 80 }).toFile(`public/posters/${item.slug}.webp`);
    } catch (e) {
      errors.push(e.message.split("\n")[0]);
    }
    if (errors.length) failures.push(`${item.slug}: ${[...new Set(errors)].join(" | ")}`);
  }
}

await Promise.all(Array.from({ length: 4 }, worker));
await browser.close();
console.log(`Captured ${items.length - failures.length} of ${items.length}`);
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
