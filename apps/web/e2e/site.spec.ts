import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = [
  "/",
  "/work/document-ai",
  "/work/customer-platform",
  "/work/this-website",
  "/work/meeting-scheduler",
  "/lab/request-log",
  "/blog",
  "/blog/the-keyword-search-that-did-nothing",
  "/blog/asking-three-times",
  "/blog/50000-rows",
  "/blog/the-button-that-lost-its-clicks",
  "/blog/fits-the-screen-but-hidden",
  "/missing",
];

for (const path of pages) {
  test(`${path} is accessible, fits the screen and has no errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error" && !message.text().includes("404"))
        errors.push(message.text());
    });

    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("data-theme", colorScheme);
      const result = await new AxeBuilder({ page }).analyze();
      expect(result.violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
      // Not innerWidth: on a phone that grows together with a page that is too wide.
      const width = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(width).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);
    }
    expect(errors).toEqual([]);
  });
}

test("every internal link leads somewhere", async ({ page, request }) => {
  const links = new Set<string>();
  for (const path of pages.slice(0, -1)) {
    await page.goto(path);
    for (const link of await page.locator('a[href^="/"]').all()) {
      links.add((await link.getAttribute("href")) ?? "");
    }
  }
  for (const link of links) {
    expect((await request.get(link)).status(), link).toBe(200);
    const id = link.split("#")[1];
    if (id) {
      await page.goto(link);
      await expect(page.locator(`#${id}`)).toBeAttached();
    }
  }
});

test("UI work opens the screens directly", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Try the UI demos" }).click();
  await expect(page).toHaveURL(/\/work\/customer-platform$/);
  await expect(page.getByRole("heading", { name: "CRM", level: 2 })).toBeInViewport();
  const parts = page.getByRole("navigation", { name: "Parts of this project" });
  await expect(parts.getByRole("link")).toHaveText([
    "CRM",
    "Component library",
    "Workflows",
    "Analytics",
    "AI chat",
    "Messages and settings",
  ]);
  await page.goto("/lab/request-log");
  await page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link", { name: "UI work" })
    .click();
  await expect(page.getByRole("heading", { name: "CRM", level: 2 })).toBeInViewport();
});

test("the project menu marks the part on screen", async ({ page }) => {
  await page.goto("/work/customer-platform");
  const parts = page.getByRole("navigation", { name: "Parts of this project" });
  await expect(parts.locator("[aria-current]")).toHaveText("CRM");
  await parts.getByRole("link", { name: "Messages and settings" }).click();
  await expect(parts.locator("[aria-current]")).toHaveText("Messages and settings");
  await expect(parts.locator("[aria-current]")).toBeInViewport({ ratio: 1 });
});

test("the blog opens from the menu and leads to a post", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Blog" }).click();
  await expect(page.getByRole("heading", { name: "Blog", level: 1 })).toBeVisible();
  await page.getByRole("link", { name: "Showing 50,000 rows without drawing them" }).click();
  await expect(page).toHaveURL(/\/blog\/50000-rows$/);
  await page.getByRole("link", { name: "All posts" }).click();
  await expect(page).toHaveURL(/\/blog$/);
});

test("technologies show their logos", async ({ page }) => {
  for (const [path, least] of [
    ["/", 35],
    ["/work/document-ai", 6],
    ["/work/meeting-scheduler", 5],
  ] as const) {
    await page.goto(path);
    const logos = page.locator('img[src^="/tech/"]');
    expect(await logos.count()).toBeGreaterThanOrEqual(least);
    for (const logo of await logos.all()) {
      await logo.scrollIntoViewIfNeeded();
      await expect
        .poll(() => logo.evaluate((image: HTMLImageElement) => image.naturalWidth))
        .toBeGreaterThan(0);
    }
  }
});

test("the search lab ranks with the chosen setup", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "See my AI work" }).click();
  const lab = page.getByRole("region", { name: "Search lab" });
  const score = lab.getByRole("status");
  await expect(score).toContainText("13 of 18 questions, and first for 12");
  await expect(lab.getByText("The right article, Plans and prices, is number 12.")).toBeVisible();
  await lab.getByRole("button", { name: "Combined, then re-sorted" }).click();
  await expect(score).toContainText("13 of 18 questions, and first for 12");
  await lab.getByRole("button", { name: "Keywords" }).click();
  await expect(score).toContainText("12 of 18 questions, and first for 10");
  await lab.getByRole("button", { name: "Combined", exact: true }).click();
  await expect(score).toContainText("16 of 18 questions, and first for 10");
  await lab.getByRole("button", { name: "All of it, in windows" }).click();
  await expect(score).toContainText("16 of 18 questions, and first for 12");
  await lab.getByLabel("Question").selectOption("What does error 429 mean?");
  await expect(lab.locator("ol li").first()).toContainText("Connecting other tools");
});

test("the chosen theme is remembered", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.getByRole("button", { name: "Switch between light and dark" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("request log searches, sorts and draws few rows", async ({ page }) => {
  await page.goto("/lab/request-log");
  const rows = page.locator("tbody tr[aria-rowindex]");
  const matches = page.getByRole("status").filter({ hasText: "match" });

  const box = page.getByRole("region", { name: "Requests, scrollable" });
  await box.evaluate((element) => element.scrollTo(0, element.scrollHeight));
  await expect(rows.last()).toHaveAttribute("aria-rowindex", "50001");
  expect(await rows.count()).toBeLessThan(40);

  await page.getByRole("button", { name: "Took" }).click();
  await page.getByRole("button", { name: "Took" }).click();
  await expect(page.getByRole("columnheader", { name: "Took" })).toHaveAttribute(
    "aria-sort",
    "descending",
  );
  const slowest = await rows.locator("td:last-child").allTextContents();
  const times = slowest.map((text) => Number(text.replace(/\D/g, "")));
  expect(times).toEqual([...times].sort((a, b) => b - a));

  await page.getByLabel("Search requests").fill("orders");
  await page.getByLabel("Status").selectOption("5");
  await expect(matches).not.toHaveText(/^50,000/);
  for (const text of await rows.allTextContents()) expect(text).toMatch(/orders.*500/);

  await page.getByLabel("Search requests").fill("nothing like this");
  await expect(matches).toHaveText("0 of 50,000 requests match");
  await expect(page.getByText("No requests match.")).toBeVisible();
});
