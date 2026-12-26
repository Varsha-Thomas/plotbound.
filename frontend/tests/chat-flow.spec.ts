import { expect, test } from "@playwright/test";

test("chat, open the page, switch characters and keep both conversations", async ({ page }) => {
  const requests: unknown[] = [];
  await page.route("**/api/chat", async (route) => {
    requests.push(route.request().postDataJSON());
    await route.fulfill({ json: { reply: "Consider the details before assuming.", provider: "Sarvam AI" } });
  });
  await page.goto("/chat/elizabeth");
  await page.getByLabel("Language", { exact: true }).selectOption("ta");
  await page.getByRole("textbox", { name: "Message" }).fill("வணக்கம்");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Consider the details before assuming.")).toBeVisible();
  await page.getByRole("button", { name: /Open the book/ }).click();
  await expect(page.getByText(/if he had not mortified mine/)).toBeVisible();
  await page.getByRole("textbox", { name: "Message" }).fill("What next?");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Consider the details before assuming.")).toHaveCount(2);
  expect(requests[0]).toMatchObject({ characterId: "elizabeth", language: "ta", messages: [{ role: "user", content: "வணக்கம்" }] });
  expect(requests[1]).toMatchObject({ messages: [{ role: "user" }, { role: "assistant" }, { role: "user" }] });
  await page.getByRole("button", { name: "Chat with Mr. Darcy" }).click();
  await expect(page).toHaveURL(/\/chat\/darcy$/);
  await expect(page.getByRole("heading", { name: "Mr. Darcy" }).first()).toBeVisible();
  await expect(page.getByText("Consider the details before assuming.")).toHaveCount(0);
  await page.getByRole("button", { name: "Chat with Elizabeth Bennet" }).click();
  await expect(page.getByText("Consider the details before assuming.")).toHaveCount(2);
});

test("missing provider configuration is visible and the user can retry", async ({ page }) => {
  await page.route("**/api/chat", (route) => route.fulfill({ status: 503, json: { error: "Sarvam is not configured." } }));
  await page.goto("/chat/heathcliff");
  await page.getByRole("textbox", { name: "Message" }).fill("Hello!");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("log").getByRole("alert")).toContainText("Sarvam is not configured.");
  await expect(page.getByRole("textbox", { name: "Message" })).toHaveValue("Hello!");
});
