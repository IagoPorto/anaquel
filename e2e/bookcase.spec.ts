import fs from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

/** The placeholder library that playwright.config.ts seeds for this run. */
const library = path.join(process.env.ANAQUEL_E2E_DIR!, "books");

const book = (page: Page, title: string) => page.locator(`.book[aria-label^="${title},"]`);
const slots = (page: Page) => page.locator("#shelves .slot");

async function open(page: Page, title: string) {
  await book(page, title).click();
  await expect(page.locator("#detail")).toBeVisible();
  await expect(page.locator("#detail-title")).toHaveText(title);
  // The cover has swung open once the tome carries its class.
  await expect(page.locator("#tome")).toHaveClass(/\bopen\b/);
}

// Every test ends by checking that the page's scripts threw nothing.
const errors = new WeakMap<Page, string[]>();

test.beforeEach(async ({ page }) => {
  const list: string[] = [];
  errors.set(page, list);
  page.on("pageerror", (error) => list.push(error.message));
  await page.goto("/");
});

test.afterEach(async ({ page }) => {
  expect(errors.get(page)).toEqual([]);
});

test("shows every book on the shelves, each with a spine", async ({ page }) => {
  const count = await slots(page).count();
  expect(count).toBeGreaterThan(30);
  await expect(page.locator("#count")).toHaveText(String(count));
  await expect(page.locator("#shelves .slot .volume")).toHaveCount(count);
});

test("searches by title or author, ignoring accents and case", async ({ page }) => {
  const all = await slots(page).count();
  const search = page.locator("#search");

  await search.fill("dracula");
  await expect(slots(page)).toHaveCount(1);
  await expect(page.locator("#count-word")).toHaveText("book");

  await search.fill("galdos");
  await expect(book(page, "Fortunata y Jacinta")).toBeVisible();
  await expect(slots(page)).toHaveCount(1);

  await search.fill("austen");
  await expect(slots(page)).toHaveCount(2);
  await expect(page.locator("#count-word")).toHaveText("books");

  await search.fill("nothing like this");
  await expect(slots(page)).toHaveCount(0);
  await expect(page.locator("#no-match")).toBeVisible();

  await search.fill("");
  await expect(slots(page)).toHaveCount(all);
  await expect(page.locator("#no-match")).toBeHidden();
});

test("sorts by title", async ({ page }) => {
  const titles = () =>
    slots(page).evaluateAll((els) => els.map((el) => JSON.parse((el as HTMLElement).dataset.book!).title as string));
  const collator = new Intl.Collator("en", { numeric: true });
  const sorted = [...(await titles())].sort(collator.compare);
  await page.locator("#sort").selectOption("title");
  // The shelf is rearranged inside a view transition, a frame or more later.
  await expect.poll(titles).toEqual(sorted);
});

test("opens a book, downloads its epub and closes it", async ({ page }) => {
  await open(page, "Dracula");
  await expect(page.locator("#detail-author")).toHaveText("Bram Stoker");

  const [download] = await Promise.all([page.waitForEvent("download"), page.locator("#download").click()]);
  expect(download.suggestedFilename()).toMatch(/\.epub$/);
  expect(fs.statSync((await download.path())!).size).toBeGreaterThan(0);

  await page.locator("#close").click();
  await expect(page.locator("#detail")).toBeHidden();
});

test("takes a book off the shelf into .trash, asking first", async ({ page }, info) => {
  // Each project takes off a different book, since they share the library.
  const title = info.project.name === "phone" ? "Middlemarch" : "Walden";
  const file = fs.readdirSync(library).find((f) => f.startsWith(`${title} - `))!;
  const before = await slots(page).count();

  await open(page, title);
  const remove = page.locator("#remove");
  await remove.click();
  // The first press only asks.
  await expect(remove).toHaveText("Yes, take it off");
  await expect(page.locator("#status")).toContainText(".trash");
  expect(fs.existsSync(path.join(library, file))).toBe(true);

  await remove.click();
  await expect(page.locator("#detail")).toBeHidden();
  await expect(book(page, title)).toHaveCount(0);
  await expect(page.locator("#count")).toHaveText(String(before - 1));

  expect(fs.existsSync(path.join(library, file))).toBe(false);
  expect(fs.existsSync(path.join(library, ".trash", file))).toBe(true);

  await page.reload();
  await expect(slots(page)).toHaveCount(before - 1);
  await expect(book(page, title)).toHaveCount(0);
});

test.describe("in Spanish", () => {
  test.use({ locale: "es-ES" });

  test("follows the browser's language", async ({ page }) => {
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.locator("#count-word")).toHaveText("libros");
    await expect(page.locator("#search")).toHaveAttribute("placeholder", "Buscar título o autor");
    await open(page, "Niebla");
    await expect(page.locator("#remove")).toHaveText("Quitar de la estantería");
  });
});

test("answers a missing page with its own 404", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "A book is missing here" })).toBeVisible();
});
