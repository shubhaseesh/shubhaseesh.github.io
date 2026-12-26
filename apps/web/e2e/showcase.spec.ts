import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const groups = {
  CRM: ["Pipeline", "Contacts", "Contact record", "Inbox"],
  "Component library": ["Playground", "Theme", "Forms", "Overlays", "Data and feedback"],
  Workflows: ["Builder", "Runs", "Recipes"],
  Analytics: ["Overview", "Funnel", "Channels", "Retention"],
  "AI chat": ["Chat", "Compare models", "Agent setup"],
  "Messages and settings": ["Message composer", "Import contacts", "Team access"],
};

/** Slides a strip to one screen and waits until that screen has loaded. */
async function open(page: Page, group: string, title: string) {
  const tabs = page.getByRole("list", { name: `${group} screens`, exact: true });
  await tabs.getByRole("button", { name: title, exact: true }).click();
  // The strip sits under its tabs, so put the tabs just below the sticky menu.
  await tabs.evaluate((list) => window.scrollBy(0, list.getBoundingClientRect().top - 70));
  const screen = page.getByRole("region", { name: `${group}: ${title}`, exact: true });
  await expect(screen.locator("h3").first()).toBeVisible();
  await expect(screen).toBeInViewport({ ratio: 0.5 });
  return screen;
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/work/customer-platform");
});

for (const [group, titles] of Object.entries(groups)) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`${group} screens are accessible and fit, ${colorScheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.reload();
      for (const title of titles) {
        const screen = await open(page, group, title);
        await page.waitForTimeout(500);
        const cut = await screen.evaluate((root) => {
          const edge = root.getBoundingClientRect().right + 2;
          return [...root.querySelectorAll("*")]
            .filter((item) => {
              const box = item.getBoundingClientRect();
              if (!box.width || box.right <= edge || item.closest(".sr-only, .react-flow")) {
                return false;
              }
              for (let up = item.parentElement; up && up !== root; up = up.parentElement) {
                if (/auto|scroll/.test(getComputedStyle(up).overflowX)) return false;
              }
              return true;
            })
            .map((item) => item.outerHTML.slice(0, 120));
        });
        expect(cut, `${title} is cut off`).toEqual([]);
        const result = await new AxeBuilder({ page })
          .include(`section[aria-label="${group}: ${title}"]`)
          .analyze();
        const found = result.violations.flatMap((item) =>
          item.nodes.slice(0, 4).map((node) => `${title}: ${item.id}: ${node.html.slice(0, 160)}`),
        );
        expect.soft(found).toEqual([]);
      }
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
}

test("dragging a deal moves it and starts its workflow", async ({ page, isMobile }) => {
  test.skip(isMobile, "Phones use the menu on the card");
  const board = await open(page, "CRM", "Pipeline");
  const card = await board.getByRole("button", { name: /^Kaveri Organics/ }).boundingBox();
  const target = await board.getByRole("region", { name: "Contacted deals" }).boundingBox();
  if (!card || !target) throw new Error("The board is not on screen");
  await page.mouse.move(card.x + 60, card.y + 20);
  await page.mouse.down();
  await page.mouse.move(target.x + target.width / 2, target.y + 120, { steps: 12 });
  await page.mouse.up();
  await expect(board.getByRole("region", { name: "Contacted deals" })).toContainText(
    "Kaveri Organics",
  );
  await expect(page.getByText("Welcome journey started for Asha Rao")).toBeVisible();
  // The strip itself must not have moved while dragging.
  await expect(board).toBeInViewport({ ratio: 0.5 });
  const runs = await open(page, "Workflows", "Runs");
  await expect(runs.getByRole("button", { name: /Asha Rao.*Welcome journey/ })).toBeVisible();
});

test("a deal can be moved from its menu, and opened as a record", async ({ page }) => {
  const board = await open(page, "CRM", "Pipeline");
  await board.getByRole("button", { name: "Actions for Asha Rao" }).click();
  await page.getByRole("menuitemradio", { name: "Qualified" }).click();
  await expect(board.getByRole("region", { name: "Qualified deals" })).toContainText(
    "Kaveri Organics",
  );
  await board.getByRole("button", { name: "Actions for Asha Rao" }).click();
  await page.getByRole("menuitem", { name: "Open record" }).click();
  const record = page.getByRole("region", { name: "CRM: Contact record" });
  await expect(record).toBeInViewport({ ratio: 0.5 });
  await expect(record.getByRole("heading", { name: "Asha Rao" })).toBeVisible();
  await expect(record.getByRole("button", { name: "Qualified" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("a deal runs a workflow once, and closing the deal stops it", async ({ page }) => {
  const board = await open(page, "CRM", "Pipeline");
  const move = async (stage: string) => {
    await board.getByRole("button", { name: "Actions for Asha Rao" }).click();
    await page.getByRole("menuitemradio", { name: stage, exact: true }).click();
    await expect(board.getByRole("region", { name: `${stage} deals` })).toContainText("Kaveri");
  };
  for (const stage of ["Contacted", "Qualified", "Contacted"]) await move(stage);
  let runs = await open(page, "Workflows", "Runs");
  const welcome = runs.getByRole("button", { name: /Asha Rao.*Welcome journey/ });
  await expect(welcome).toHaveCount(1);
  await expect(welcome).toContainText("Running");
  await open(page, "CRM", "Pipeline");
  await move("Lost");
  runs = await open(page, "Workflows", "Runs");
  await expect(welcome).toHaveCount(1);
  await expect(welcome).toContainText("Stopped");
  await runs.getByRole("button", { name: "Skip to the next day" }).click();
  await runs.getByRole("button", { name: "Skip to the next day" }).click();
  await expect(welcome).toContainText("Stopped");
});

test("the reasons in the funnel add up to the deals lost", async ({ page }) => {
  const funnel = await open(page, "Analytics", "Funnel");
  for (const step of ["New", "Contacted", "Qualified", "Proposal"]) {
    await funnel.getByRole("button", { name: new RegExp(`^${step}`) }).click();
    const title = await funnel.getByRole("heading", { name: /^Why/ }).innerText();
    const counts = await funnel.locator("[aria-live] li .font-medium").allInnerTexts();
    const total = counts.reduce((sum, count) => sum + Number(count), 0);
    expect(title).toContain(`Why ${total} deals`);
  }
});

test("several contacts change stage together", async ({ page }) => {
  const table = await open(page, "CRM", "Contacts");
  await table.getByRole("checkbox", { name: "Select Karthik Gowda" }).click();
  await table.getByRole("checkbox", { name: "Select Rahul Verma" }).click();
  await table.getByRole("button", { name: "Change stage" }).click();
  await page.getByRole("menuitem", { name: "Won" }).click();
  await expect(table.getByRole("row", { name: /Karthik Gowda/ })).toContainText("Won");
  await expect(table.getByRole("row", { name: /Rahul Verma/ })).toContainText("Won");
});

test("a message is sent, read and answered", async ({ page }) => {
  const inbox = await open(page, "CRM", "Inbox");
  await inbox
    .getByRole("button", { name: /Meera Nair/ })
    .first()
    .click();
  await inbox.getByRole("textbox", { name: "Message to Meera Nair" }).fill("See you on Thursday");
  await inbox.getByRole("textbox", { name: "Message to Meera Nair" }).press("Enter");
  await expect(inbox.getByText("See you on Thursday").last()).toBeVisible();
  await expect(inbox.getByText("Meera Nair is typing")).toBeAttached();
  await expect(inbox.getByText("Meera Nair is typing")).not.toBeAttached();
});

test("the composer counts SMS parts as they are billed", async ({ page }) => {
  const composer = await open(page, "Messages and settings", "Message composer");
  await composer.getByRole("button", { name: "SMS", exact: true }).click();
  const message = composer.getByLabel("Message", { exact: true });
  await message.fill("a".repeat(160));
  await expect(composer.getByText("160 characters, billed as 1 part.")).toBeVisible();
  await message.fill("a".repeat(161));
  await expect(composer.getByText("161 characters, billed as 2 parts.")).toBeVisible();
  await message.fill(`${"a".repeat(69)}😀`);
  await expect(composer.getByText("71 characters, billed as 2 parts.")).toBeVisible();
});

test("the form explains every mistake, then submits", async ({ page }) => {
  const form = await open(page, "Component library", "Forms");
  await form.getByRole("button", { name: "Schedule campaign" }).click();
  await expect(form.getByText("6 fields need your attention")).toBeVisible();
  await form.getByLabel("Campaign name").fill("Diwali early access");
  await form.getByRole("combobox", { name: "Audience" }).click();
  await page.getByRole("option", { name: "Hot leads" }).click();
  await form.getByRole("radio", { name: /Announce/ }).click();
  await form.getByRole("button", { name: "Send on" }).click();
  await page.getByRole("button", { name: "Go to the Next Month" }).click();
  await page.locator("[data-slot=calendar] td button:enabled").nth(10).click();
  await form.getByLabel("Message").fill("Our festival collection opens tomorrow.");
  await form.getByRole("checkbox").click();
  await form.getByRole("button", { name: "Schedule campaign" }).click();
  await expect(form.getByText("Diwali early access is scheduled")).toBeVisible();
});

test("playground writes the code for the chosen props", async ({ page }) => {
  const playground = await open(page, "Component library", "Playground");
  await playground.getByRole("switch", { name: "loading" }).click();
  await playground.getByLabel("label").fill("Saving");
  await expect(playground.locator("pre")).toContainText("<Spinner />");
  await expect(playground.locator("pre")).toContainText("Saving");
  await expect(playground.getByRole("button", { name: "Saving" })).toBeDisabled();
});

test("a recipe opens in the builder, takes a new step and runs", async ({ page }) => {
  const recipes = await open(page, "Workflows", "Recipes");
  await recipes.getByRole("button", { name: "Use recipe: White-glove start" }).click();
  const builder = page.getByRole("region", { name: "Workflows: Builder" });
  await expect(builder).toBeInViewport({ ratio: 0.5 });
  await expect(builder.getByRole("heading", { name: "White-glove start" })).toBeVisible();
  await expect(builder.getByText("4 steps, starts at Won")).toBeVisible();
  await builder.getByRole("button", { name: "Add a step at position 1" }).click();
  await page.getByRole("menuitem", { name: "Wait" }).click();
  await expect(builder.getByText("5 steps, starts at Won")).toBeVisible();
  await builder.getByRole("button", { name: "Test", exact: true }).click();
  await expect(builder.getByText("Reached the end.")).toBeVisible({ timeout: 10_000 });
});

test("the assistant answers from the records and can change them", async ({ page }) => {
  const chat = await open(page, "AI chat", "Chat");
  await chat.getByRole("button", { name: "Model: Petal Core" }).click();
  await page.getByRole("option", { name: /Petal Deep/ }).click();
  await chat.getByRole("button", { name: "Which deals need attention?" }).click();
  await expect(chat.getByRole("button", { name: "How it thought about this" })).toBeVisible();
  await expect(chat.getByRole("button", { name: /without contact/ }).first()).toBeVisible({
    timeout: 10_000,
  });
  await chat.getByRole("textbox", { name: "Message the assistant" }).fill("Move Asha Rao to Won");
  await chat.getByRole("button", { name: "Send", exact: true }).click();
  await chat.getByRole("button", { name: "Move deal" }).click({ timeout: 10_000 });
  await expect(chat.getByText("Kaveri Organics is now in Won.")).toBeVisible();
  const board = await open(page, "CRM", "Pipeline");
  await expect(board.getByRole("region", { name: "Won deals" })).toContainText("Kaveri Organics");
});

test("three models answer side by side", async ({ page }) => {
  const compare = await open(page, "AI chat", "Compare models");
  await compare.getByRole("button", { name: "Run" }).click();
  const third = compare.getByRole("region", { name: "Answer 3" });
  await third.getByRole("button", { name: "Pick as best" }).click({ timeout: 10_000 });
  await expect(third.getByRole("button", { name: "Best answer" })).toBeVisible();
});

test("an import has its bad rows fixed and reaches the board", async ({ page }) => {
  const importer = await open(page, "Messages and settings", "Import contacts");
  await importer.getByRole("button", { name: "Check rows" }).click();
  await expect(importer.getByText("2 of 5 rows need a fix.")).toBeVisible();
  await importer.getByLabel("Email for Sana Sheikh").fill("sana@deccanprints.example");
  await importer.getByLabel("Deal value for Ishita Sen").fill("100000");
  await importer.getByRole("button", { name: "Import 5 contacts" }).click();
  const board = await open(page, "CRM", "Pipeline");
  await expect(board.getByRole("region", { name: "New deals" })).toContainText("Malabar Spices");
});

test("full screen opens, keeps its place and closes with Escape", async ({ page }) => {
  const overview = await open(page, "Analytics", "Funnel");
  await page.getByRole("button", { name: "Open Funnel full screen" }).click();
  const box = await overview.boundingBox();
  expect(box?.width).toBe(await page.evaluate(() => document.documentElement.clientWidth));
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Close" })).toHaveCount(0);
  await expect(overview).toBeInViewport({ ratio: 0.5 });
});
