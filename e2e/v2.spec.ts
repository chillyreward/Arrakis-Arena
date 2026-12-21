import { test, expect } from "@playwright/test";
const shot = (name: string) => process.env.SHOTS ? `${process.env.SHOTS}/${name}` : undefined;

test("Reversi: the C++ engine in a worker replies to a move", async ({ page }, info) => {
  const errs: string[] = []; page.on("pageerror", (e) => errs.push(e.message));
  await page.goto("/games/reversi");
  await expect(page.getByText(/C\+\+ engine running as WebAssembly/)).toBeVisible({ timeout: 15000 });
  await page.getByRole("radio", { name: "Pyon" }).click();
  // legal first moves for the dark side are d3, c4, f5, e6 (squares 19, 26, 37, 44)
  await page.getByRole("gridcell", { name: /^d3 legal/ }).click();
  await expect(page.getByText("Your move. Orange dots are legal.")).toBeVisible({ timeout: 15000 });
  const s = shot(`reversi-${info.project.name}.png`); if (s) await page.screenshot({ path: s, fullPage: true });
  expect(errs).toEqual([]);
});

test("Sudoku: deal, hint, place the hinted digit", async ({ page }, info) => {
  await page.goto("/games/sudoku");
  await page.getByRole("radio", { name: "Pyon" }).click();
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

test("Paths index lists the new Paths, and a lab lesson works", async ({ page }, info) => {
  await page.goto("/path");
  for (const n of ["Machine learning", "Neural networks", "Robotics", "Quantum computing", "Data structures", "Code Lab"]) await expect(page.getByRole("link", { name: new RegExp(n) })).toBeVisible();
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

test("School: index lists every term, a unit page ticks a topic and keeps it", async ({ page }, info) => {
  await page.goto("/school");
  for (const t of ["Year 2, Semester II", "Year 3, Semester I", "Year 4, Semester II", "AI specialisation (your major)", "Extra tracks"]) await expect(page.getByRole("heading", { name: t, exact: true })).toBeVisible();
  const s1 = shot(`school-${info.project.name}.png`); if (s1) await page.screenshot({ path: s1, fullPage: true });
  await page.getByRole("link", { name: /Neural Networks/ }).click();
  await expect(page.getByRole("heading", { name: /Neural Networks/, level: 1 })).toBeVisible();
  const box = page.getByRole("checkbox", { name: "Backpropagation and the chain rule; computational graphs" });
  await box.check(); await page.reload();
  await expect(page.getByRole("checkbox", { name: "Backpropagation and the chain rule; computational graphs" })).toBeChecked();
  const s2 = shot(`unit-${info.project.name}.png`); if (s2) await page.screenshot({ path: s2, fullPage: true });
});

test("Dune tiers change the game: 2048 Pyon is a 5 by 5 board", async ({ page }, info) => {
  await page.goto("/games/2048");
  await page.getByRole("radio", { name: "Pyon" }).click();
  await expect(page.getByText(/5 × 5 board, reach 2048/)).toBeVisible();
  await page.getByRole("radio", { name: "Kwisatz Haderach" }).click();
  await expect(page.getByText(/reach 8192/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Undo" })).toHaveCount(0);
  const s = shot(`tiers-${info.project.name}.png`); if (s) await page.screenshot({ path: s, fullPage: true });
});

test("Quantum lab makes a Bell state", async ({ page }, info) => {
  await page.goto("/path/quantum/qc-3");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "H q0" }).click();
  await page.getByRole("button", { name: "CNOT q0→q1" }).click();
  await expect(page.getByText("The qubits are entangled")).toBeVisible();
  const s = shot(`quantum-${info.project.name}.png`); if (s) await page.screenshot({ path: s, fullPage: true });
});
