import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 1440, height: 1024 } });

const shot = (page: Page, name: string) =>
  page.screenshot({ path: `test-results/screens/b_${name}.png`, animations: "disabled" });

test("first-time creator sets up availability", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => sessionStorage.setItem("firstTime", "1"));
  await page.goto("/bookings");
  await expect(page.getByRole("heading", { name: /Get paid for your time/ })).toBeVisible();
  await shot(page, "first");
  await page.getByRole("link", { name: "Set up bookings" }).click();
  await expect(page.getByRole("button", { name: "Save availability" })).toBeDisabled();
  await shot(page, "avail");

  await page.getByRole("button", { name: "Add hours on Monday" }).click();
  await page.getByRole("button", { name: /^Start time/ }).click();
  await expect(page.getByRole("option", { name: "6:00 PM In use" })).toBeDisabled();
  await shot(page, "addhours");
  await page.getByRole("option", { name: "7:00 PM" }).click();
  await page.getByRole("button", { name: "Confirm hours" }).click();
  await expect(page.getByRole("button", { name: "7:00 – 9:00 PM" })).toBeVisible();

  await page.getByRole("button", { name: "Copy Monday's hours" }).click();
  await shot(page, "copy");
  await page.getByRole("button", { name: "Copy to 4 days" }).click();
  await page.getByRole("button", { name: "Copy Tuesday's hours" }).click();
  await shot(page, "copysame");
  await page.getByRole("button", { name: "Cancel", exact: true }).click();

  await page.getByRole("button", { name: "Add unavailable days" }).click();
  await page.getByRole("button", { name: "Tue, Oct 20" }).click();
  await page.getByRole("button", { name: "Thu, Oct 22" }).click();
  await page.getByLabel("Note for yourself (optional)").fill("Goa shoot");
  await expect(page.getByText("2 booked calls fall on these days")).toBeVisible();
  await shot(page, "unavail");
  await page.getByRole("dialog").getByRole("button", { name: "Add unavailable days" }).click();

  await page.getByRole("link", { name: "Home" }).click();
  await expect(page.getByRole("dialog", { name: "Save changes to availability?" })).toBeVisible();
  await shot(page, "unsaved");
  await page.getByRole("button", { name: "Keep editing" }).click();

  await page.getByRole("button", { name: "Save availability" }).click();
  await expect(page.getByRole("button", { name: "Saving…" })).toBeVisible();
  await expect(page.getByText("Availability saved")).toBeVisible();
  await shot(page, "saved");
  await page.getByRole("link", { name: "Bookings", exact: true }).first().click();
  await expect(page.getByRole("heading", { name: "Bookings", exact: true })).toBeVisible();
  await expect(page.getByText("NEEDS YOUR RESPONSE")).toBeVisible();
});

test("switching to pricing with unsaved hours asks first", async ({ page }) => {
  await page.goto("/bookings");
  await page.getByRole("link", { name: "Manage availability & Pricing" }).click();
  await page.getByRole("checkbox", { name: "Available on Sunday" }).click();
  await page.getByRole("tab", { name: "Pricing" }).click();
  await shot(page, "switch");
  await page.getByRole("button", { name: "Discard" }).click();
  await expect(page.getByText("The Pricing tab isn’t part of this design yet.")).toBeVisible();
});

test("manage requests and calls", async ({ page }) => {
  await page.goto("/bookings");
  await shot(page, "locked");
  const priya = page.getByRole("listitem", { name: "Request from Priya Sharma" });
  await priya.getByRole("button", { name: "View details" }).click();
  await shot(page, "panel");
  await page.getByRole("dialog").getByRole("button", { name: "Decline" }).click();
  await shot(page, "decline");
  await page.getByRole("button", { name: "Decline request" }).click();
  await expect(page.getByText("Request declined · Priya is refunded ₹1,500")).toBeVisible();
  await shot(page, "declined");
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(priya).toBeVisible();

  await priya.getByRole("button", { name: "Accept" }).click();
  await expect(page.getByRole("listitem", { name: "Call with Priya Sharma" })).toBeVisible();
  await page.getByRole("button", { name: "Cancel all upcoming calls" }).click();
  await page.getByRole("button", { name: "Cancel all calls" }).click();
  await expect(page.getByText("No upcoming calls.")).toBeVisible();
});

test("call notifications", async ({ page }) => {
  await page.goto("/home?call=soon");
  await expect(page.getByText("Your call with Kabir is coming up")).toBeVisible();
  await shot(page, "soon_toast");
  await page.goto("/bookings?call=live");
  await expect(page.getByRole("region", { name: "Next call" }).getByRole("button", { name: "Join now" })).toBeVisible();
  await shot(page, "live");
});
