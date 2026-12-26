import { expect, test } from "@playwright/test";

test("enter a world, keep a character and find it after reload", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Some stories/ })).toBeVisible();
  await page.getByRole("button", { name: "Enter Wuthering Heights" }).click();
  await page.getByRole("button", { name: /Heathcliff/ }).click();
  await page.getByRole("button", { name: "Keep on my shelf" }).click();
  await expect(page.getByText("Your selected character:")).toContainText("Heathcliff");
  await page.reload();
  await page.getByRole("button", { name: /My shelf/ }).click();
  await expect(page.getByText("Your selected character:")).toContainText("Heathcliff");
  await page.getByRole("button", { name: "Remove Wuthering Heights" }).click();
  await expect(page.getByText(/Your shelf is empty/)).toBeVisible();
  await page.getByRole("button", { name: "Close dialog" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("page fits the viewport and saving is reversible", async ({ page }) => {
  await page.goto("/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("button", { name: "Save Pride and Prejudice" }).click();
  const saved = page.getByRole("button", { name: "Saved: Pride and Prejudice" });
  await expect(saved).toHaveAttribute("aria-pressed", "true");
  await saved.click();
  await expect(page.getByRole("button", { name: "Save Pride and Prejudice" })).toHaveAttribute("aria-pressed", "false");
});
