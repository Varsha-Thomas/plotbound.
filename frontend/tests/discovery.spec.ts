import { expect, test } from "@playwright/test";

test("discover, choose, switch and retain a character", async ({ page }, testInfo) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Some stories/ })).toBeVisible();
  await page.getByRole("link", { name: "Meet the characters", exact: true }).click();
  await page.getByRole("button", { name: /Sherlock Holmes/ }).click();
  await expect(page.getByRole("dialog", { name: "Sherlock Holmes" })).toBeVisible();
  await page.getByRole("button", { name: "Choose Sherlock" }).click();
  await expect(page.getByText("Your selected character:")).toContainText("Sherlock Holmes");
  await page.getByRole("button", { name: "Switch character" }).click();
  await page.getByRole("button", { name: /Helen Stoner/ }).click();
  await page.getByRole("button", { name: "Choose Helen" }).click();
  await expect(page.getByText("Your selected character:")).toContainText("Helen Stoner");
  await page.reload();
  if (testInfo.project.name === "mobile") await page.getByRole("button", { name: "Toggle navigation" }).click();
  await page.getByRole("button", { name: /My shelf/ }).click();
  await expect(page.getByText("Your selected character:")).toContainText("Helen Stoner");
  await page.getByRole("button", { name: "Remove from shelf" }).click();
  await expect(page.getByText(/Your shelf is empty/)).toBeVisible();
  await page.getByRole("button", { name: "Close dialog" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("page fits viewport and story save is reversible", async ({ page }) => {
  await page.goto("/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("button", { name: "Save story" }).click();
  await expect(page.getByRole("button", { name: "Saved", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Saved", exact: true }).click();
  await expect(page.getByRole("button", { name: "Save story" })).toHaveAttribute("aria-pressed", "false");
});
