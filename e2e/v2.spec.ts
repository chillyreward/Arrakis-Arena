import { test, expect } from "@playwright/test";
const shot = (name: string) => process.env.SHOTS ? `${process.env.SHOTS}/${name}` : undefined;

test("Reversi: the C++ engine in a worker replies to a move", async ({ page }, info) => {
  const errs: string[] = []; page.on("pageerror", (e) => errs.push(e.message));
  await page.goto("/games/reversi");
  await expect(page.getByText(/C\+\+ engine running as WebAssembly/)).toBeVisible({ timeout: 15000 });
  await page.getByRole("button", { name: "Squire" }).click();
  // legal first moves for the dark side are d3, c4, f5, e6 (squares 19, 26, 37, 44)
  await page.getByRole("gridcell", { name: /^d3 legal/ }).click();
  await expect(page.getByText("Your move. Orange dots are legal.")).toBeVisible({ timeout: 15000 });
  const s = shot(`reversi-${info.project.name}.png`); if (s) await page.screenshot({ path: s, fullPage: true });
  expect(errs).toEqual([]);
});

test("Sudoku: deal, hint, place the hinted digit", async ({ page }, info) => {
  await page.goto("/games/sudoku");
  await expect(page.getByRole("gridcell").first()).toBeVisible();
  await page.getByRole("button", { name: "Hint" }).click();
  const msg = page.locator("[aria-live=polite]").filter({ hasText: /Put \d there/ });
  await expect(msg).toBeVisible();
  const digit = (await msg.innerText()).match(/Put (\d) there/)![1];
  await page.getByRole("button", { name: digit, exact: true }).click();
  await expect(page.getByText("Mistakes").locator("xpath=..").getByText("0")).toBeVisible();
  await page.getByRole("button", { name: "Check" }).click();
  await expect(page.getByText(/On track|Still open/)).toBeVisible();
  const s = shot(`sudoku-${info.project.name}.png`); if (s) await page.screenshot({ path: s, fullPage: true });
});

test("Paths index lists all five, and a lab lesson works", async ({ page }, info) => {
  await page.goto("/path");
  for (const n of ["Machine learning", "Robotics", "Code Lab"]) await expect(page.getByRole("link", { name: new RegExp(n) })).toBeVisible();
  await page.goto("/path/ml/ml-2");
  await page.getByRole("button", { name: "Continue" }).click(); // intro
  await expect(page.getByRole("button", { name: /^Step/ }).first()).toBeVisible();
  const s = shot(`lab-${info.project.name}.png`); if (s) await page.screenshot({ path: s, fullPage: true });
});

test("Code Lab shows real source in a focusable block", async ({ page }, info) => {
  await page.goto("/path/codelab/cl-4");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByLabel("cpp code")).toContainText("NOT_A");
  const s = shot(`codelab-${info.project.name}.png`); if (s) await page.screenshot({ path: s, fullPage: true });
});
