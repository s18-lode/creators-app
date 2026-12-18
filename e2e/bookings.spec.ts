import { expect, test } from "@playwright/test";

import { logInAsDemoCreator } from "./helpers";

test.beforeEach(async ({ page }) => {
  await logInAsDemoCreator(page);
  await page.goto("/dashboard/bookings");
});

test("accepting a request moves it to Upcoming", async ({ page }) => {
  const needsResponse = page.getByRole("region", { name: /needs your response/i });
  const firstRequest = needsResponse.getByRole("article").first();
  const name = await firstRequest.getByRole("heading").first().innerText();

  await firstRequest.getByRole("button", { name: "Accept" }).click();

  await expect(page.getByText(/call confirmed/i).first()).toBeVisible();
  await expect(
    page
      .getByRole("region", { name: /upcoming/i })
      .getByText(name)
      .first(),
  ).toBeVisible();
});

test("declining needs a message when the reason is Other", async ({ page }) => {
  const firstRequest = page
    .getByRole("region", { name: /needs your response/i })
    .getByRole("article")
    .first();
  await firstRequest.getByRole("button", { name: "Decline" }).click();

  const dialog = page.getByRole("dialog");
  await dialog.getByRole("radio", { name: "Other" }).click();
  await expect(dialog.getByRole("button", { name: "Decline request" })).toBeDisabled();

  await dialog.getByLabel(/message for/i).fill("Travelling that week, sorry!");
  await dialog.getByRole("button", { name: "Decline request" }).click();
  await expect(dialog).toBeHidden();
});

test("leaving availability with unsaved changes asks first", async ({ page }) => {
  await page.getByRole("link", { name: /manage availability/i }).click();
  await expect(page.getByRole("heading", { name: "Weekly hours" })).toBeVisible();

  await page.getByRole("checkbox", { name: "Sunday" }).click();
  await expect(page.getByRole("button", { name: "Save availability" })).toBeEnabled();

  await page.getByRole("link", { name: "Bookings" }).first().click();
  const dialog = page.getByRole("dialog", { name: "Save changes to availability?" });
  await expect(dialog).toBeVisible();

  await dialog.getByRole("button", { name: "Keep editing" }).click();
  await expect(page).toHaveURL(/availability/);
});
