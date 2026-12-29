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

test("genre filter narrows the shelf", async ({ page }) => {
  await page.goto("/");
  const mystery = page.getByRole("button", { name: "Mystery", exact: true });
  // Retry until the page is interactive; an earlier click does nothing.
  await expect(async () => {
    await mystery.click();
    await expect(mystery).toHaveAttribute("aria-pressed", "true", { timeout: 500 });
  }).toPass();
  await expect(page.getByRole("button", { name: "Enter The Adventures of Sherlock Holmes" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Enter Pride and Prejudice" })).toHaveCount(0);
  await page.getByRole("button", { name: "Gothic", exact: true }).click();
  await expect(page.getByRole("button", { name: "Enter Wuthering Heights" })).toBeVisible();
});

test("a whole book opens and remembers the page", async ({ page }) => {
  await page.goto("/read/pride");
  await expect(page.getByText("It is a truth universally acknowledged")).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByText(/^Page 2 of/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/^Page 2 of/)).toBeVisible();
  await page.getByLabel("Jump to chapter").selectOption({ label: "Chapter 3" });
  await expect(page.getByRole("heading", { name: "Chapter 3" })).toBeVisible();
});
