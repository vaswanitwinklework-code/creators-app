import { expect, test, type Page } from "@playwright/test";

test.use({ viewport: { width: 375, height: 740 }, hasTouch: true, isMobile: true });

// Screenshot, then record anything wider than the phone.
async function check(page: Page, name: string) {
  await page.screenshot({ path: `test-results/screens/m_${name}.png`, animations: "disabled" });
  const overflow = await page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    return [...document.querySelectorAll<HTMLElement>("body *")]
      .filter((el) => {
        const box = el.getBoundingClientRect();
        if (!box.width || (box.right <= width + 1 && box.left >= -1)) return false;
        // Content inside a horizontal scroller or clipped box doesn't widen the page.
        for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
          if (getComputedStyle(p).overflowX !== "visible") return false;
        }
        return true;
      })
      .slice(0, 3)
      .map((el) => `${el.tagName} ${el.className} ${el.textContent?.slice(0, 40)}`);
  });
  expect.soft(overflow, `${name} is wider than the screen`).toEqual([]);
}

test("login screens fit a phone", async ({ page }) => {
  await page.goto("/");
  await check(page, "landing");
  await page.getByRole("button", { name: "Join as a Creator" }).click();
  await check(page, "welcome");
  await page.getByRole("button", { name: "Use Mobile Number" }).click();
  await page.getByLabel("Mobile number").fill("+91 98765 43210");
  await page.getByRole("button", { name: "Send Code" }).click();
  await check(page, "otp");
  await page.getByLabel("Digit 1").fill("482916");
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page.getByRole("heading", { name: "Complete your profile" })).toBeVisible();
  await check(page, "profile");
  await page.goto("/onboarding/website");
  await check(page, "website");
});

test("booking screens fit a phone", async ({ page }) => {
  await page.goto("/bookings");
  await check(page, "dashboard");
  await page.getByRole("button", { name: "View details" }).first().click();
  await check(page, "panel");
  await page.getByRole("dialog").getByRole("button", { name: "Decline" }).click();
  await check(page, "decline");
  await page.getByRole("button", { name: "Decline request" }).click();
  await check(page, "declined");

  await page.goto("/bookings/availability?tabs");
  await check(page, "avail");
  await page.getByRole("button", { name: "Add hours on Monday" }).click();
  await check(page, "addhours");
  await page.getByRole("button", { name: "Cancel" }).click();
  await page.getByRole("button", { name: "Copy Monday's hours" }).click();
  await check(page, "copy");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Add unavailable days" }).click();
  await check(page, "unavail");
  await page.keyboard.press("Escape");

  await page.goto("/home?call=live");
  await check(page, "toast");
  await page.getByRole("button", { name: "Open menu" }).click();
  await check(page, "menu");
  await page.getByRole("dialog").getByRole("link", { name: "Bookings" }).click();
  await expect(page).toHaveURL(/bookings/);
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.evaluate(() => sessionStorage.setItem("firstTime", "1"));
  await page.goto("/bookings?call=later");
  await check(page, "first");
});
