import { test, expect } from "@playwright/test";

test("Scoreboard: a mark updates the mean, GPA and class", async ({ page }) => {
  await page.goto("/school/scores");
  await page.getByLabel("Score for CMT 210, percent").fill("80");
  await page.getByLabel("Score for MAT 101, percent").fill("60");
  // credit-weighted: (80*5 + 60*3) / 8 = 72.5; simple mean 70
  await expect(page.getByText("70.0%").first()).toBeVisible();
  await expect(page.getByText(/First Class Honours/)).toBeVisible();
  // 80 → 4.0 × 5 credits, 60 → 3.5 × 3 credits: (20 + 10.5) / 8 = 3.8125 → 3.81; 4-point (20 + 9) / 8 = 3.625 → 3.63
  await expect(page.getByText(/GPA 3\.81 of 4\.0 \(4-point 3\.63\)/)).toBeVisible();
  await page.getByRole("radio", { name: "Credit-weighted" }).click();
  await expect(page.getByText("72.5%").first()).toBeVisible();
  // decimals can be typed
  await page.getByLabel("Score for MAT 101, percent").fill("62.5");
  await expect(page.getByLabel("Score for MAT 101, percent")).toHaveValue("62.5");
  await page.getByLabel("Semester taken for MAT 101").selectOption("y3s1");
  await expect(page.getByText(/GPA 3\.81 of 4\.0/)).toBeVisible();
});

test("Word games load the dictionary and play", async ({ page }) => {
  const errs: string[] = []; page.on("pageerror", (e) => errs.push(e.message));
  await page.goto("/games/scrabble");
  await page.getByRole("radio", { name: "Pyon" }).click();
  await page.getByRole("button", { name: /^Hint/ }).click();
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await expect(page.getByText(/^You: /)).toBeVisible({ timeout: 15000 });
  await expect(page.getByText(/^Arena: |^Arena passed|^Arena exchanged/)).toBeVisible({ timeout: 20000 });
  await page.goto("/games/boggle");
  await expect(page.getByRole("button", { name: /^Letter / }).first()).toBeVisible({ timeout: 15000 });
  expect(errs).toEqual([]);
});

test("Puzzles render without errors", async ({ page }) => {
  const errs: string[] = []; page.on("pageerror", (e) => errs.push(e.message));
  for (const g of ["crossword", "mahjong", "nonograms", "jigsaw", "brain-test"]) {
    await page.goto(`/games/${g}`);
    await expect(page.getByRole("radio", { name: "Kwisatz Haderach" })).toBeVisible();
    await page.getByRole("radio", { name: "Kwisatz Haderach" }).click();
  }
  await page.getByRole("button", { name: "Mental maths" }).click();
  await page.getByRole("button", { name: "Start 60 seconds" }).click();
  await expect(page.getByLabel("Answer")).toBeVisible();
  expect(errs).toEqual([]);
});

test("Gym check-in and food log persist", async ({ page }) => {
  await page.goto("/body");
  await page.getByRole("button", { name: "Yo, I hit the gym" }).click();
  await expect(page.getByRole("button", { name: /Logged/ })).toBeVisible();
  await page.getByLabel("What you had").fill("ugali and sukuma");
  await page.getByRole("button", { name: "Add" }).click();
  await page.reload();
  await expect(page.getByText("ugali and sukuma")).toBeVisible();
  await expect(page.getByRole("button", { name: /Logged/ })).toBeVisible();
});

test("Campaign, levels, mnemonics, install pages", async ({ page }) => {
  await page.goto("/campaign"); await expect(page.getByText(/days to January 2029/)).toBeVisible();
  await page.goto("/levels"); await expect(page.getByRole("heading", { name: /Kwisatz Haderach/ })).toBeVisible();
  await page.goto("/mnemonics"); await page.getByRole("button", { name: "+ Add to Never forget" }).first().click();
  await expect(page.getByText("✓ In Never forget").first()).toBeVisible();
  await page.goto("/drills"); await expect(page.getByText(/Put them in order/)).toBeVisible();
  await page.goto("/install"); await expect(page.getByRole("img", { name: /QR code/ })).toBeVisible();
});

test("Score box on a unit page feeds the Scoreboard", async ({ page }) => {
  await page.goto("/school/cmt-210");
  await page.getByLabel("Your final mark").fill("67.5");
  await expect(page.getByText(/^3\.74-point 3\.0$/)).toBeVisible();      // 65–69 → 3.7 (plain 4-point: B = 3.0)
  await expect(page.getByText(/adds 18\.5 of 20 possible grade points/)).toBeVisible(); // 3.7 × 5
  await page.goto("/school/scores");
  await expect(page.getByLabel("Score for CMT 210, percent")).toHaveValue("67.5");
  await expect(page.getByText(/GPA 3\.70 of 4\.0/)).toBeVisible();
});

test("The site offers both the Android app and the web app", async ({ page }) => {
  await page.goto("/");
  const apk = page.getByRole("link", { name: /Android app/ }).first();
  await expect(apk).toHaveAttribute("href", /releases\/latest\/download\/arrakis-arena\.apk$/);
  await page.getByRole("button", { name: /Web app/ }).first().click();
  await expect(page.getByText(/Install app|already using/)).toBeVisible();
  await page.goto("/install");
  await expect(page.getByRole("link", { name: /Android app/ })).toBeVisible();
});
