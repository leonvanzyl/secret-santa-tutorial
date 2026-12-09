// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CardDescription, CardHeader } from "@/components/ui/card";
import { WrappedGift } from "./wrapped-gift";

// The confetti is decoration; these tests are about who sees what.
vi.mock("@/lib/confetti", () => ({ burstConfetti: vi.fn() }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const GROUP = "0b6a3c1e-6f0e-4a59-9d55-2f1f3c1a7e01";
const MUM = "1f9b0d6c-3a1e-4d2b-8c47-5e6f7a8b9c01";
const TEEN = "2a8c1e7d-4b2f-4e3c-9d58-6f7a8b9cad02";
const FIRST_DRAW = "2026-12-01T18:00:00.000Z";
const REDRAW = "2026-12-03T09:30:00.000Z";

type Viewer = { memberId: string; drawnAt: string; match: { id: string; name: string } };

let root: Root | null = null;
let container: HTMLElement;

/** Loads the group page's match card for one person, the way a fresh page load would. */
async function openGroupPage({ memberId, drawnAt, match }: Viewer) {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  // Mirrors the children the group page passes in (src/app/(app)/groups/[id]/page.tsx).
  const props = { groupId: GROUP, memberId, drawnAt } as { groupId: string };
  await act(async () => {
    root!.render(
      <WrappedGift {...props}>
        <CardHeader className="gap-2">
          <CardDescription className="type-kicker">You&apos;re buying for</CardDescription>
          <h2 className="type-title break-words">{match.name}</h2>
        </CardHeader>
      </WrappedGift>,
    );
  });
}

async function leavePage() {
  await act(async () => root?.unmount());
  root = null;
  container.remove();
}

const unwrapButton = () =>
  Array.from(container.querySelectorAll("button")).find((b) => b.textContent?.includes("Unwrap it"));

/** The match is showing when the wrapping's button is gone and the contents aren't inert. */
function matchIsShowing() {
  const contents = container.querySelector("[data-testid=my-match] > div");
  return !unwrapButton() && contents !== null && !contents.hasAttribute("inert");
}

/** A keyboard user tabs to "Unwrap it" and presses Enter. */
async function unwrap() {
  const button = unwrapButton();
  expect(button, "the gift should be wrapped before unwrapping").toBeDefined();
  button!.focus();
  expect(document.activeElement).toBe(button);
  await act(async () => button!.click());
}

/** What a screen reader announces when an element takes focus (enough of it for this test). */
function announced(el: Element) {
  const labelledBy = el.getAttribute("aria-labelledby");
  if (labelledBy) {
    return labelledBy
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent ?? "")
      .join(" ");
  }
  return el.getAttribute("aria-label") ?? el.textContent ?? "";
}

beforeEach(() => localStorage.clear());
afterEach(async () => {
  if (root) await leavePage();
  localStorage.clear();
});

describe("WrappedGift", () => {
  it("stays open for the same person coming back to the same draw", async () => {
    const mum: Viewer = { memberId: MUM, drawnAt: FIRST_DRAW, match: { id: TEEN, name: "Rudolph Reindeer" } };
    await openGroupPage(mum);
    expect(matchIsShowing()).toBe(false);
    await unwrap();
    expect(matchIsShowing()).toBe(true);
    await leavePage();

    await openGroupPage(mum);
    expect(matchIsShowing()).toBe(true);
  });

  it("arrives wrapped for the next person who signs in on the same device", async () => {
    await openGroupPage({ memberId: MUM, drawnAt: FIRST_DRAW, match: { id: TEEN, name: "Rudolph Reindeer" } });
    await unwrap();
    await leavePage(); // Mum signs out.

    // Her teenager signs in on the same browser and opens the same group.
    await openGroupPage({ memberId: TEEN, drawnAt: FIRST_DRAW, match: { id: MUM, name: "Mary Christmas" } });
    expect(matchIsShowing(), "the teenager's match was revealed without unwrapping").toBe(false);
  });

  it("arrives wrapped again after the organiser redraws", async () => {
    await openGroupPage({ memberId: MUM, drawnAt: FIRST_DRAW, match: { id: TEEN, name: "Rudolph Reindeer" } });
    await unwrap();
    await leavePage();

    // The draw is cancelled and names are drawn again: a new drawnAt, a new match.
    await openGroupPage({ memberId: MUM, drawnAt: REDRAW, match: { id: "3c", name: "Holly Berry" } });
    expect(matchIsShowing(), "the new match was revealed without unwrapping").toBe(false);
  });

  it("moves focus to the revealed match and announces who you're buying for", async () => {
    await openGroupPage({ memberId: MUM, drawnAt: FIRST_DRAW, match: { id: TEEN, name: "Rudolph Reindeer" } });
    await unwrap();

    await vi.waitFor(() => {
      const focused = document.activeElement;
      expect(focused, "focus fell back to <body> after the button was removed").not.toBe(document.body);
      expect(container.querySelector("[data-testid=my-match]")?.contains(focused)).toBe(true);
      expect(announced(focused!)).toMatch(/buying for/i);
      expect(announced(focused!)).toContain("Rudolph Reindeer");
    });
  });

  it("never writes the match into storage", async () => {
    const match = { id: TEEN, name: "Rudolph Reindeer" };
    await openGroupPage({ memberId: MUM, drawnAt: FIRST_DRAW, match });
    await unwrap();

    const stored = Object.keys(localStorage).flatMap((key) => [key, localStorage.getItem(key) ?? ""]);
    expect(stored.length).toBeGreaterThan(0);
    for (const text of stored) {
      expect(text).not.toContain(match.id);
      expect(text).not.toContain(match.name);
      expect(text).not.toContain("Rudolph");
    }
  });
});
