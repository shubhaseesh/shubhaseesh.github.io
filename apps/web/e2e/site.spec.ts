import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = [
  "/",
  "/work/this-website",
  "/work/meeting-scheduler",
  "/lab/request-log",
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
      const button = page.getByRole("banner").getByRole("button", { name: "Inspect" });
      await button.click();
      await expect(button).toHaveAttribute("aria-pressed", "true");
      const result = await new AxeBuilder({ page }).analyze();
      expect(result.violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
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

test("inspect explains each part and links to its code", async ({ page }) => {
  await page.goto("/");
  const note = page.locator(".part-note").first();
  await expect(note).toBeHidden();
  await page.getByRole("button", { name: "Inspect this page" }).click();
  await expect(note).toBeVisible();
  await expect(note.getByRole("link")).toHaveAttribute("href", /src\/sections\/hero\.tsx$/);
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
