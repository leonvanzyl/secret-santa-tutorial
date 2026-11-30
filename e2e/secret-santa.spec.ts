import { type Browser, type Page, expect, test } from "@playwright/test";

/**
 * The core journey, end to end: sign up, start a group, join by invite link,
 * write wish lists, add a couple rule, draw names, and check that each person
 * sees only their own match while an outsider sees nothing.
 *
 * Set EVIDENCE_DIR to save screenshots of each step (used for pull requests).
 */

const run = Date.now().toString(36);
const password = `pw-${crypto.randomUUID()}`;
const evidence = process.env.EVIDENCE_DIR;

async function snap(page: Page, name: string) {
  if (evidence) await page.screenshot({ path: `${evidence}/${name}.png`, fullPage: true });
}

/** A fresh browser session that signs up a new test account. */
async function signUp(browser: Browser, name: string, next = "/groups") {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(`/sign-in?next=${encodeURIComponent(next)}`);
  await page.getByRole("button", { name: "Create a test account" }).click();
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Email").fill(`${name.toLowerCase().split(" ")[0]}-${run}@example.test`);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create test account" }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/sign-in"));
  return page;
}

async function joinByInvite(browser: Browser, name: string, invite: string) {
  const page = await signUp(browser, name, new URL(invite).pathname);
  await page.getByRole("button", { name: /^Join / }).click();
  await page.waitForURL(/\/groups\/[0-9a-f-]{36}$/);
  return page;
}

async function addWish(page: Page, wish: string) {
  await page.getByLabel("What would you like?").fill(wish);
  await page.getByRole("button", { name: "Add to my list" }).click();
  await expect(page.getByText(wish).first()).toBeVisible();
}

async function pick(page: Page, label: string, option: string) {
  await page.getByRole("combobox", { name: label }).click();
  await page.getByRole("option", { name: option }).click();
}

async function matchOf(page: Page) {
  await page.reload();
  const card = page.getByTestId("my-match");
  await expect(card).toBeVisible();
  return (await card.locator('[data-slot="card-title"]').innerText()).trim();
}

test("signed-out visitors see the landing page and are sent to sign in", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Draw names. Keep the surprise." })).toBeVisible();
  await snap(page, "01-landing");

  await page.goto("/groups");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fgroups/);
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
  await snap(page, "02-sign-in");
});

test("a group draws names and everyone sees only their own match", async ({ browser }) => {
  // ---- Alice starts a group.
  const alice = await signUp(browser, "Alice Example");
  await expect(alice.getByText("You're not in any groups yet")).toBeVisible();
  await snap(alice, "03-no-groups-yet");

  await alice.getByRole("link", { name: "Start a group" }).first().click();
  await alice.getByLabel("Group name").fill(`Family Christmas ${run}`);
  await alice.getByLabel("Spending limit").fill("About $30");
  await alice.getByLabel("Gift exchange date").fill("2026-12-25");
  await alice.getByRole("button", { name: "Create group" }).click();
  await alice.waitForURL(/\/groups\/[0-9a-f-]{36}$/);
  const groupUrl = alice.url();
  await expect(alice.getByText("You need at least three people to draw names.")).toBeVisible();
  await addWish(alice, "Cosy hiking socks");
  const invite = await alice.getByRole("textbox", { name: "Invite link" }).inputValue();
  expect(invite).toContain("/invite/");
  await snap(alice, "04-group-created");

  // ---- Bob and Carol join from the invite link.
  const bob = await joinByInvite(browser, "Bob Example", invite);
  await addWish(bob, "A board game");
  const carol = await joinByInvite(browser, "Carol Example", invite);
  await addWish(carol, "A good mystery novel");
  await snap(carol, "05-member-view");

  // ---- A couple rule that makes the draw impossible is explained, not ignored.
  await alice.reload();
  await pick(alice, "This person", "Alice Example");
  await pick(alice, "won't draw", "Bob Example");
  await alice.getByRole("button", { name: "Add couple rule" }).click();
  await expect(alice.getByText("Alice Example & Bob Example")).toBeVisible();

  await alice.getByRole("button", { name: "Draw names" }).click();
  await alice.getByRole("alertdialog").getByRole("button", { name: "Draw names" }).click();
  await expect(alice.getByRole("alertdialog").getByText(/there's no way to draw names/)).toBeVisible();
  await snap(alice, "06-impossible-draw-explained");
  await alice.keyboard.press("Escape");

  // ---- Remove the rule and draw for real.
  await alice.getByRole("button", { name: "Remove", exact: true }).click();
  await alice.getByRole("alertdialog").getByRole("button", { name: "Remove rule" }).click();
  await expect(alice.getByText("Alice Example & Bob Example")).toBeHidden();

  await alice.getByRole("button", { name: "Draw names" }).click();
  await alice.getByRole("alertdialog").getByRole("button", { name: "Draw names" }).click();
  await expect(alice.getByTestId("my-match")).toBeVisible();
  await snap(alice, "07-organiser-sees-own-match");

  // ---- Everyone has exactly one match, nobody drew themselves.
  const matches = {
    "Alice Example": await matchOf(alice),
    "Bob Example": await matchOf(bob),
    "Carol Example": await matchOf(carol),
  };
  for (const [giver, receiver] of Object.entries(matches)) expect(receiver).not.toBe(giver);
  expect(new Set(Object.values(matches)).size).toBe(3);
  await snap(bob, "08-member-sees-own-match");

  // ---- Nobody's page shows anyone else's match.
  for (const page of [alice, bob, carol]) {
    await expect(page.getByText("You're buying for")).toHaveCount(1);
  }

  // ---- An outsider can't see the group, and the invite link is closed.
  const dan = await signUp(browser, "Dan Example");
  await dan.goto(groupUrl);
  await expect(dan.getByRole("heading", { name: "Nothing here" })).toBeVisible();
  await snap(dan, "09-outsider-cannot-see-group");
  await dan.goto(invite);
  await expect(dan.getByText("Names have already been drawn for this group")).toBeVisible();
  await snap(dan, "10-invite-closed-after-draw");
});
