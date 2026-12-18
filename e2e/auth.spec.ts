import path from "node:path";

import { expect, test } from "@playwright/test";

import { DEMO_USER } from "./helpers";

test.describe("sign in", () => {
  test("existing creator logs in with email and password", async ({ page }) => {
    await page.goto("/auth");
    await page.getByLabel("Email").fill(DEMO_USER.email);
    await page.getByRole("button", { name: "Continue with Email" }).click();

    await page.getByLabel("Password", { exact: true }).fill("wrong-password");
    await page.getByRole("button", { name: "Log In" }).click();
    await expect(page.getByRole("alert")).toBeVisible();

    await page.getByLabel("Password", { exact: true }).fill(DEMO_USER.password);
    await page.getByRole("button", { name: "Log In" }).click();
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test("phone sign-in with the mock code", async ({ page }) => {
    await page.goto("/auth");
    await page.getByRole("button", { name: "Use Mobile Number" }).click();
    await page.getByLabel("Mobile number").fill("98765 43210");
    await page.getByRole("button", { name: "Send Code" }).click();

    await page.getByLabel("Digit 1").pressSequentially("123456");
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test("protected pages redirect to sign in", async ({ page }) => {
    await page.goto("/dashboard/bookings");
    await expect(page).toHaveURL(/\/auth/);
  });
});

test("new creator signs up and finishes their profile", async ({ page }) => {
  const email = `new.creator.${Date.now()}@example.com`;

  await page.goto("/auth");
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Continue with Email" }).click();

  await page.getByLabel("New password", { exact: true }).fill("Creator@2026");
  await page.getByRole("button", { name: "Create Account" }).click();

  await expect(page).toHaveURL(/\/onboarding\/profile/);
  await page
    .locator('input[type="file"]')
    .setInputFiles(path.join(__dirname, "fixtures/avatar.png"));
  await page.getByRole("dialog").getByRole("button", { name: "Save Photo" }).click();
  await page.getByLabel("First name").fill("Riya");
  await page.getByLabel("Last name").fill("Mehta");
  await page.getByLabel("Username").fill(`riya${Date.now() % 100000}`);
  const continueButton = page.getByRole("button", { name: "Continue" });
  await expect(continueButton).toBeEnabled();
  await continueButton.click();

  await expect(page).toHaveURL(/\/onboarding\/website/);
});
