import { expect, test } from "@playwright/test";

test("chat flow from frontend to backend works", async ({ page }) => {
  await page.goto("/");

  const input = page.locator("textarea");
  await input.fill("来週末に温泉旅行へ行きたい");

  await page.getByRole("button", { name: "Send" }).click();

  await expect(page.getByText("response_markdown")).toBeVisible();
  await expect(page.getByText("trip_plan")).toBeVisible();
});
