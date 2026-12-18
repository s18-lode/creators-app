import { expect, type Page } from "@playwright/test";

export const DEMO_USER = { email: "aanya@example.com", password: "Password@123" };

/** Logs in as the seeded creator and resets bookings so every test starts from the same data. */
export async function logInAsDemoCreator(page: Page) {
  await page.goto("/auth");
  await page.getByLabel("Email").fill(DEMO_USER.email);
  await page.getByRole("button", { name: "Continue with Email" }).click();
  await page.getByLabel("Password", { exact: true }).fill(DEMO_USER.password);
  await page.getByRole("button", { name: "Log In" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await page.request.post("/api/demo", { data: { action: "reset" } });
}
