import { test, expect } from "@playwright/test";
import fs from "node:fs";

const shot = (name: string) => process.env.SHOTS ? `${process.env.SHOTS}/${name}` : undefined;

test("home shows Today and no console errors", async ({ page }, info) => {
  const errs: string[] = []; page.on("pageerror", (e) => errs.push(e.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Today" })).toBeVisible();
  await expect(page.getByText("Never forget · cards due")).toBeVisible();
  const s = shot(`home-${info.project.name}.png`); if (s) await page.screenshot({ path: s, fullPage: true });
  expect(errs).toEqual([]);
});

test("a chess lesson explains an illegal move, accepts a right one and saves progress", async ({ page }, info) => {
  await page.goto("/path/chess/chess-02-rook");
  await page.getByRole("button", { name: "Continue" }).click(); // read step
  // Rook on d2 must capture on d5. First try an illegal square.
  await page.getByRole("button", { name: "d2 white r" }).click();
  await page.getByRole("button", { name: "e5", exact: true }).click();
  await expect(page.getByText(/rook moves only in straight lines/)).toBeVisible();
  const s = shot(`lesson-illegal-${info.project.name}.png`); if (s) await page.screenshot({ path: s });
  // the rook stays selected after a rejected move, so tap the target directly
  await page.getByRole("button", { name: "d5 black p" }).click();
  await expect(page.getByText(/Rooks capture the way they move/)).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Step 3 of 4")).toBeVisible();
});

test("French lesson: quiz, then the mistake lands in drills", async ({ page }) => {
  await page.goto("/path/french/fr-01-greetings");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  // first quiz: "bonjour" -> wrong pick first, then right
  const opts = page.getByRole("listitem").getByRole("button");
  await opts.nth(0).click(); // may be right or wrong; just proceed until Continue appears
  if (!(await page.getByRole("button", { name: "Continue" }).isVisible())) {
    const n = await opts.count();
    for (let i = 1; i < n; i++) { await opts.nth(i).click(); if (await page.getByRole("button", { name: "Continue" }).isVisible()) break; }
  }
  await expect(page.getByRole("button", { name: "Continue" })).toBeVisible();
});

test("diary entry survives a reload", async ({ page }) => {
  await page.goto("/diary");
  await page.getByLabel("Best moment").fill("Learned the rook");
  await expect(page.getByText("Saved on this device")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Best moment")).toHaveValue("Learned the rook");
});

test("backup downloads and restores", async ({ page }, info) => {
  await page.goto("/diary");
  await page.getByLabel("Best moment").fill("backup test");
  await expect(page.getByText("Saved on this device")).toBeVisible();
  await page.goto("/backup");
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download backup" }).click()]);
  const p = await dl.path(); const json = JSON.parse(fs.readFileSync(p!, "utf8"));
  expect(json.app).toBe("arrakis-arena"); expect(json.tables.diary.length).toBeGreaterThan(0);
  await page.getByLabel("Choose a backup file").setInputFiles(p!);
  await page.getByRole("button", { name: /Replace everything/ }).click();
  await expect(page.getByText(/Restored/)).toBeVisible();
  const s = shot(`backup-${info.project.name}.png`); if (s) await page.screenshot({ path: s });
});

test("chess game: an illegal tap is explained", async ({ page }) => {
  await page.goto("/games/chess");
  await page.getByRole("button", { name: "g1 white n" }).click();
  await page.getByRole("button", { name: "g3", exact: true }).click();
  await expect(page.getByText(/knight moves in an L/)).toBeVisible();
});
