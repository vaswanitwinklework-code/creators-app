import { expect, test, type Page } from "@playwright/test";

const shot = (page: Page, name: string) =>
  page.screenshot({ path: `test-results/screens/${name}.png`, animations: "disabled" });

// 1×1 PNG, enough to exercise the cropper.
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhWpQZQAAAABJRU5ErkJggg==",
  "base64",
);

async function openSignIn(page: Page) {
  await page.goto("/");
  await shot(page, "landing");
  await page.getByRole("button", { name: "Sign In" }).click();
}

test("existing creator: wrong password, reset link, then log in", async ({ page }) => {
  await openSignIn(page);
  await shot(page, "welcome");
  await page.getByLabel("Email", { exact: true }).fill("aanya.kapoor");
  await page.getByRole("button", { name: "Continue with Email" }).click();
  await expect(page.getByText("Please enter a valid email address.")).toBeVisible();

  await page.getByLabel("Email", { exact: true }).fill("aanya@example.com");
  await page.getByRole("button", { name: "Continue with Email" }).click();
  await page.getByLabel("Password", { exact: true }).fill("wrongpass");
  await page.getByRole("button", { name: "Log In" }).click();
  await expect(page.getByText("Incorrect password.")).toBeVisible();
  await shot(page, "wrong_pw");

  await page.getByRole("button", { name: "Forgot password?" }).click();
  await shot(page, "check_inbox");
  await page.getByRole("button", { name: "Resend link" }).click();
  await page.getByRole("button", { name: "Send Reset Link" }).click();
  await page.getByRole("button", { name: "Back to Log In" }).click();
  await page.getByLabel("Password", { exact: true }).fill("Creator@123");
  await page.getByRole("button", { name: "Log In" }).click();
  await expect(page).toHaveURL(/bookings/);
});

test("new creator: password, profile errors, crop, website", async ({ page }) => {
  await openSignIn(page);
  await page.getByLabel("Email", { exact: true }).fill("new.creator@example.com");
  await page.getByRole("button", { name: "Continue with Email" }).click();
  await page.getByLabel("Password", { exact: true }).fill("weak123");
  await page.getByLabel("Password", { exact: true }).blur();
  await expect(page.getByRole("button", { name: "Create Account" })).toBeDisabled();
  await shot(page, "weak_pw");
  await page.getByLabel("Password", { exact: true }).fill("Str0ng!pass");
  await page.getByRole("button", { name: "Create Account" }).click();

  await shot(page, "profile_empty");
  await page.getByLabel("First Name").fill("Aanya");
  await page.getByLabel("Last Name").fill("Kapoor");
  await page.getByLabel("Username").fill("maya");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("A profile photo is required")).toBeVisible();
  await shot(page, "no_photo");

  const input = page.getByLabel("Profile photo");
  await input.setInputFiles({ name: "big.png", mimeType: "image/png", buffer: Buffer.alloc(6 * 1024 * 1024) });
  await expect(page.getByText("This file is too large.")).toBeVisible();
  await input.setInputFiles({ name: "broken.png", mimeType: "image/png", buffer: Buffer.from("broken") });
  await expect(page.getByRole("heading", { name: "Upload failed" })).toBeVisible();
  await shot(page, "upload_failed");
  await page.getByRole("button", { name: "Cancel" }).click();

  await input.setInputFiles({ name: "me.png", mimeType: "image/png", buffer: PNG });
  await expect(page.getByRole("img", { name: "Selected photo" })).toBeVisible();
  await shot(page, "crop");
  await page.getByRole("button", { name: "Save Photo" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("This username is already taken.")).toBeVisible();
  await shot(page, "username_taken");
  await page.getByRole("button", { name: "maya.kapoor" }).click();
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page.getByRole("heading", { name: "Here's your website" })).toBeVisible();
  await expect(page.getByLabel("Website preview").getByText("creators.app/maya.kapoor")).toBeVisible();
  await page.screenshot({ path: "test-results/screens/website.png", fullPage: true });
});

test("phone sign-in with OTP", async ({ page }) => {
  await openSignIn(page);
  await page.getByRole("button", { name: "Use Mobile Number" }).click();
  await shot(page, "phone");
  await page.getByLabel("Mobile number").fill("+91 98765 43210");
  await page.getByRole("button", { name: "Send Code" }).click();
  await page.getByLabel("Digit 1").pressSequentially("111111");
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page.getByText("That code didn't match.")).toBeVisible();
  await shot(page, "wrong_code");
  await page.getByLabel("Digit 1").fill("482916");
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page.getByRole("heading", { name: "Complete your profile" })).toBeVisible();
});
