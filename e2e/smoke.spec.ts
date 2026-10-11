import { expect, test } from "@playwright/test";
import { freshDemo } from "./helpers";

test.beforeEach(async ({ page }) => {
  await freshDemo(page);
});

test("capture a person and find them in People", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "People" })).toBeVisible();

  await page.getByRole("link", { name: "Capture someone you just met" }).click();
  await expect(page).toHaveURL(/\/capture/);
  await page
    .getByLabel("Describe who you just met")
    .fill("Met Lena Park at the library, she's into chess and film");
  // The mock AI fills the form after a short pause; the name field is the proof.
  await expect(page.getByLabel("Name")).toHaveValue(/Lena Park/, { timeout: 5_000 });
  await page.getByRole("button", { name: /^Save/ }).click();

  await expect(page).toHaveURL(/\/people\/p_/);
  await expect(page.getByRole("heading", { name: "Lena Park" })).toBeVisible();

  await page.goto("/");
  await page.getByRole("searchbox", { name: "Search people" }).fill("Lena");
  await expect(page.getByRole("link", { name: /Lena Park/ })).toBeVisible();
});

test("open the nudge for someone who is due", async ({ page }) => {
  await page.goto("/people/p_jake");
  await expect(page.getByRole("heading", { name: "Jake Moreno" })).toBeVisible();
  await page.getByRole("link", { name: "Reach out" }).click();
  await expect(page).toHaveURL(/\/people\/p_jake\/nudge/);
  await expect(page.getByRole("heading", { name: /Suggested messages|Ways to help/ })).toBeVisible();
  // At least one drafted message is offered.
  await expect(page.getByRole("textbox").first()).not.toBeEmpty();
});

test("change the default reminder cadence", async ({ page }) => {
  await page.goto("/settings/reminders");
  const weekly = page.getByRole("radio", { name: "Weekly" });
  await weekly.click();
  await expect(weekly).toHaveAttribute("aria-checked", "true");
  await expect(page.getByRole("status")).toContainText(/New people/);

  // It persisted: reload and the same option is still selected.
  await page.reload();
  await expect(page.getByRole("radio", { name: "Weekly" })).toHaveAttribute("aria-checked", "true");
});

test("someone adds themselves through the QR form", async ({ page }) => {
  await page.goto("/add/abe");
  await expect(page.getByRole("heading", { name: /Abe wants to remember you/ })).toBeVisible();
  await page.getByLabel("Your name").fill("Noor Haddad");
  await page.getByRole("button", { name: "Tennis", exact: true }).click();
  await page.getByRole("button", { name: /^Share with Abe/ }).click();
  await expect(page.getByText(/Shared with Abe/)).toBeVisible();

  // It landed in the host's notebook.
  await page.goto("/add-me");
  await expect(page.getByRole("link", { name: /Noor Haddad/ })).toBeVisible();
});

test("run a double opt-in intro in demo mode", async ({ page }) => {
  await page.goto("/network");
  await page.getByRole("link", { name: "Suggest an intro" }).click();
  await expect(page).toHaveURL(/\/intro\//);
  await page.getByRole("button", { name: /Send to both/ }).click();
  await expect(page.getByText(/waiting/i).first()).toBeVisible();

  // Demo-only box simulates both replies.
  const yes = page.getByRole("button", { name: "Says yes" });
  await yes.nth(0).click();
  await expect(yes.nth(0)).toBeDisabled(); // answered rows lock
  await yes.nth(1).click();
  await expect(page.getByText(/They.re connected/)).toBeVisible();
});
