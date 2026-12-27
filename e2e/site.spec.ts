import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { strFromU8, unzipSync } from "fflate";
import registry from "../src/generated/registry.json" with { type: "json" };

function watch(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  return errors;
}
const frame = (page: Page) => page.frameLocator("iframe");

for (const path of ["/", "/library", "/library/heat-plate", "/studio/peel-card", "/docs/start", "/docs/licences"]) {
  for (const width of [320, 360, 390, 1366, 1920]) {
    test(`${path} at ${width}px has no errors and no sideways scroll`, async ({ page }) => {
      const errors = watch(page);
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await expect(page.locator("h1").first()).toBeVisible();
      await page.waitForTimeout(500);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    });
  }
}

test("every internal link on the main pages resolves", async ({ page, request }) => {
  const seen = new Set<string>();
  for (const path of ["/", "/library", "/library/ribbon-text", "/docs/start", "/docs/contributing"]) {
    await page.goto(path);
    for (const href of await page.locator("a[href^='/']").evaluateAll((all) => all.map((a) => a.getAttribute("href")!))) seen.add(href.split(/[?#]/)[0]);
  }
  expect(seen.size).toBeGreaterThan(50);
  const results = await Promise.all([...seen].map(async (href) => [href, (await request.get(href)).status()] as const));
  expect(results.filter(([, status]) => status !== 200)).toEqual([]);
  expect((await request.get("/library/not-a-thing")).status()).toBe(404);
});

test("library: search, filters, shareable address and empty state", async ({ page }) => {
  await page.goto("/library");
  const cards = page.locator("article");
  await expect(cards).toHaveCount(registry.length);
  // The shortcut works once the page has hydrated.
  await expect(async () => {
    await page.keyboard.press("/");
    await expect(page.locator("input[type=search]").first()).toBeFocused({ timeout: 500 });
  }).toPass();
  await page.keyboard.type("marquee");
  await expect(page).toHaveURL(/q=marquee/);
  await expect(cards.first()).toContainText("Momentum Marquee");
  await page.getByRole("button", { name: "Clear filters" }).click();
  await page.getByLabel("Any framework").selectOption("html");
  await expect(cards).toHaveCount(registry.filter((i) => i.static).length);
  await page.getByRole("button", { name: /^Templates/ }).click();
  const expected = registry.filter((i) => i.static && i.category === "templates").length;
  await expect(cards).toHaveCount(expected);
  await page.reload();
  await expect(cards).toHaveCount(expected);
  await page.goto("/library?q=zzzz");
  await expect(page.getByText("Nothing fits those filters")).toBeVisible();
});

test("library: one live preview at a time, and only on hover", async ({ page }) => {
  await page.goto("/library");
  await expect(page.locator("iframe")).toHaveCount(0);
  await page.locator("article").nth(1).locator("img").hover();
  await expect(page.locator("article").nth(1).locator("iframe")).toHaveCount(1);
  await page.locator("article").nth(2).locator("img").hover();
  await expect(page.locator("article").nth(1).locator("iframe")).toHaveCount(0);
  await expect(page.locator("iframe")).toHaveCount(1);
});

test("favourites and recently viewed survive a reload", async ({ page }) => {
  await page.goto("/library/peel-card");
  await page.getByRole("button", { name: "Add to favourites" }).click();
  await page.goto("/library?saved=1");
  await expect(page.locator("article")).toHaveCount(1);
  await expect(page.locator("article")).toContainText("Peel Card");
  await expect(page.getByRole("heading", { name: "Recently viewed" })).toBeVisible();
});

test("detail: preview, code, copy", async ({ page }) => {
  await page.goto("/library/magnetic-button");
  await expect(frame(page).getByRole("button", { name: "Start a project" })).toBeVisible();
  await page.getByRole("tab", { name: "Code" }).click();
  await page.getByRole("button", { name: "Copy code" }).click();
  await expect(page.getByText("Copied")).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied.replace(/\r\n/g, "\n")).toBe(readFileSync("registry/components/magnetic-button.tsx", "utf8").replace(/\r\n/g, "\n"));
});

test("studio: edits reach the preview, the code, the link, the prompt and the zip", async ({ page }) => {
  const errors = watch(page);
  await page.goto("/studio/magnetic-button");
  await expect(frame(page).getByRole("button", { name: "Start a project" })).toBeVisible();
  await page.getByLabel("Label", { exact: true }).fill("Light the kiln");
  await expect(frame(page).getByRole("button", { name: "Light the kiln" })).toBeVisible();
  await page.getByLabel("Radius value").fill("3");
  await expect(frame(page).getByRole("button")).toHaveCSS("border-radius", "3px");
  await page.getByLabel("Fill hex value").fill("#a4542c");
  const code = page.getByRole("region", { name: "React for Magnetic Button" });
  await expect(code.locator(".marked")).toHaveCount(3);
  await expect(code).toContainText('accent = "#a4542c"');

  await expect(page).toHaveURL(/#v=.*a4542c/);
  await page.reload();
  await expect(page.getByLabel("Label", { exact: true })).toHaveValue("Light the kiln");
  await expect(frame(page).getByRole("button", { name: "Light the kiln" })).toBeVisible();

  await page.getByRole("tab", { name: "Prompt" }).click();
  await expect(page.getByRole("region", { name: "Prompt for" })).toContainText("Light the kiln");

  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download .zip" }).click()]);
  const files = unzipSync(readFileSync(await download.path()));
  expect(Object.keys(files)).toHaveLength(7);
  expect(strFromU8(files["magnetic-button/magnetic-button.tsx"])).toContain('label = "Light the kiln"');

  await page.getByRole("button", { name: "Reset" }).click();
  await expect(frame(page).getByRole("button", { name: "Start a project" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("studio: screen sizes, background and shortcuts", async ({ page }) => {
  await page.goto("/studio/receipt-pricing");
  const preview = page.locator("iframe");
  await expect(frame(page).getByRole("heading").first()).toBeVisible();
  await page.keyboard.press("3");
  await expect(preview).toHaveCSS("width", "390px");
  await page.keyboard.press("2");
  await expect(preview).toHaveCSS("width", "820px");
  await page.keyboard.press("1");
  await expect(preview).toHaveCSS("width", "1280px");
  await page.goto("/studio/tumbler-loader");
  await expect(frame(page).locator(".stage")).toHaveAttribute("data-stage", "light");
  await expect(frame(page).getByRole("status")).toBeVisible();
  await page.keyboard.press("b");
  await expect(frame(page).locator(".stage")).toHaveAttribute("data-stage", "dark");
});

for (const slug of ["peel-card", "folder-tabs", "matcap-knot", "curtain-aurora"]) {
  test(`exported HTML runs on its own: ${slug}`, async ({ page, context }) => {
    await page.goto(`/studio/${slug}`);
    await page.getByRole("tab", { name: "HTML" }).click();
    await expect(page.getByRole("region", { name: "HTML for" })).toContainText("<!doctype html>");
    await page.getByRole("button", { name: "Copy page" }).click();
    await expect(page.getByText("Copied")).toBeVisible();
    const html = await page.evaluate(() => navigator.clipboard.readText());
    const alone = await context.newPage();
    const errors = watch(alone);
    await alone.route("http://export.test/**", (route) => route.fulfill({ contentType: "text/html", body: html }));
    await alone.goto("http://export.test/");
    await expect(alone.locator("#root > :not(style)").first()).toBeVisible({ timeout: 30_000 });
    expect(errors).toEqual([]);
  });
}

test("command palette: open, search, choose with the keyboard", async ({ page }) => {
  await page.goto("/");
  await expect(async () => {
    await page.keyboard.press("Control+k");
    await expect(page.getByRole("combobox")).toBeVisible({ timeout: 500 });
  }).toPass();
  await page.keyboard.type("cloth");
  await expect(page.getByRole("option").first()).toContainText("Cloth Flag");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/library\/cloth-flag/);
});

test("theme: follows the system, then the visitor", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/docs/start");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: /^Theme/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("previews are isolated from the platform", async ({ page }) => {
  await page.goto("/library/peel-card");
  await expect(frame(page).locator("article")).toBeVisible();
  const inside = page.frames().find((f) => f.url().includes("/preview/"))!;
  const reach = await inside.evaluate(() => {
    try {
      return String(window.parent.document.title);
    } catch (e) {
      return (e as Error).name;
    }
  });
  expect(reach).toBe("SecurityError");
});

test("registry files follow the shadcn format and allow any origin", async ({ request }) => {
  const response = await request.get("/r/folder-tabs.json");
  expect(response.headers()["access-control-allow-origin"]).toBe("*");
  const item = await response.json();
  expect(item.dependencies).toEqual(["motion"]);
  expect(item.files[0].content).toContain("export function FolderTabs");
});
