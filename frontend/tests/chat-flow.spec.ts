import { expect, test } from "@playwright/test";

test("start and switch a conversation, send multiple turns with the selected language", async ({ page }) => {
  const requests: unknown[] = [];
  await page.route("**/api/chat", async (route) => {
    requests.push(route.request().postDataJSON());
    await route.fulfill({ json: { reply: "Consider the details before assuming.", provider: "Sarvam AI" } });
  });
  await page.goto("/");
  await page.getByRole("button", { name: /Sherlock Holmes/ }).click();
  await page.getByRole("link", { name: "Start conversation" }).click();
  await expect(page.getByRole("heading", { name: "Sherlock Holmes", exact: true }).first()).toBeVisible();
  await page.getByLabel("Language", { exact: true }).selectOption("ta");
  await page.getByRole("textbox", { name: "Message" }).fill("வணக்கம்");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Consider the details before assuming.")).toBeVisible();
  await page.getByRole("textbox", { name: "Message" }).fill("What next?");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Consider the details before assuming.")).toHaveCount(2);
  expect(requests[0]).toMatchObject({ characterId: "sherlock", language: "ta", messages: [{ role: "user", content: "வணக்கம்" }] });
  expect(requests[1]).toMatchObject({ messages: [{ role: "user" }, { role: "assistant" }, { role: "user" }] });
  await page.getByRole("link", { name: "Chat with Helen Stoner" }).click();
  await expect(page.getByRole("heading", { name: "Helen Stoner", exact: true }).first()).toBeVisible();
  await expect(page.getByText("Consider the details before assuming.")).toHaveCount(0);
});

test("missing provider configuration is visible and the user can retry", async ({ page }) => {
  await page.route("**/api/chat", (route) => route.fulfill({ status: 503, json: { error: "Sarvam is not configured." } }));
  await page.goto("/chat/helen");
  await page.getByRole("textbox", { name: "Message" }).fill("Hello!");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("log").getByRole("alert")).toContainText("Sarvam is not configured.");
  await expect(page.getByRole("textbox", { name: "Message" })).toHaveValue("Hello!");
});
