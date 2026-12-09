// @vitest-environment happy-dom
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { WishListEditor } from "./[id]/wish-list-editor";
import { addWish, updateWish } from "./actions";
import { GroupForm } from "./group-form";

// The real actions talk to the database. These stand in for the server's answer.
vi.mock("./actions", () => ({
  addWish: vi.fn(),
  updateWish: vi.fn(),
  deleteWish: vi.fn(),
}));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const LINK_ERROR = "That doesn't look like a web link. Try copying it from the shop's page.";
const DATE_ERROR = "Pick the exchange date from the calendar.";
const SOCKS = { id: "wish-1", title: "Cosy socks", url: null, note: null };

let root: Root | null = null;
let container: HTMLElement;

async function show(ui: ReactNode) {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => root!.render(ui));
}

afterEach(async () => {
  await act(async () => root?.unmount());
  root = null;
  container.remove();
  vi.clearAllMocks();
});

/** The input or textarea with this label. */
function field(label: string) {
  const tag = Array.from(container.querySelectorAll("label")).find((l) => l.textContent === label);
  expect(tag, `a field labelled "${label}"`).toBeDefined();
  return document.getElementById(tag!.htmlFor) as HTMLInputElement | HTMLTextAreaElement;
}

/** What the person sees in the field with this label right now. */
const valueOf = (label: string) => field(label).value;

/** Someone replaces what's in the field with `text`. */
async function type(label: string, text: string) {
  const input = field(label);
  await act(async () => {
    input.focus();
    input.value = text;
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

const button = (name: string) =>
  Array.from(container.querySelectorAll("button")).find((b) => b.textContent === name);

/** Someone presses a submit button, and the server answers. */
async function press(name: string) {
  const target = button(name);
  expect(target, `a "${name}" button`).toBeDefined();
  await act(async () => target!.click());
  // Let the mocked action resolve and React finish what it does after it, reset included.
  for (let i = 0; i < 5; i++) await act(async () => {});
}

const alerts = () =>
  Array.from(container.querySelectorAll("[role=alert]")).map((a) => a.textContent ?? "");

/** The field is marked invalid, explained by the message, and has focus. */
function expectPointedAt(label: string, message: string) {
  const input = field(label);
  expect(input.getAttribute("aria-invalid")).toBe("true");
  const described = document.getElementById(input.getAttribute("aria-describedby") ?? "");
  expect(described?.textContent).toBe(message);
  expect(described?.getAttribute("role")).toBe("alert");
  expect(document.activeElement).toBe(input);
}

describe("wish form", () => {
  it("keeps a new wish when the server rejects the link", async () => {
    vi.mocked(addWish).mockResolvedValue({ error: LINK_ERROR, field: "url" });
    await show(<WishListEditor groupId="group-1" items={[]} />);

    await type("What would you like?", "Cosy socks");
    await type("Link (optional)", "the one at Takealot");
    await type("Note (optional)", "Size M");
    await press("Add to my list");

    expect(alerts()).toEqual([LINK_ERROR]);
    expect(addWish).toHaveBeenCalledTimes(1);
    expect(vi.mocked(addWish).mock.calls[0][2].get("url")).toBe("the one at Takealot");

    expect(valueOf("What would you like?")).toBe("Cosy socks");
    expect(valueOf("Link (optional)")).toBe("the one at Takealot");
    expect(valueOf("Note (optional)")).toBe("Size M");
    expectPointedAt("Link (optional)", LINK_ERROR);
    expect(field("What would you like?").hasAttribute("aria-invalid")).toBe(false);
  });

  it("keeps an edit when the server rejects the link, instead of going back to the saved wish", async () => {
    vi.mocked(updateWish).mockResolvedValue({ error: LINK_ERROR, field: "url" });
    await show(<WishListEditor groupId="group-1" items={[SOCKS]} />);

    await act(async () => container.querySelector<HTMLElement>('[aria-label="Edit Cosy socks"]')!.click());
    await type("What would you like?", "Woolly socks");
    await type("Link (optional)", "the one at Takealot");
    await type("Note (optional)", "Grey");
    await press("Save");

    expect(alerts()).toEqual([LINK_ERROR]);
    expect(valueOf("What would you like?")).toBe("Woolly socks");
    expect(valueOf("Link (optional)")).toBe("the one at Takealot");
    expect(valueOf("Note (optional)")).toBe("Grey");
    expectPointedAt("Link (optional)", LINK_ERROR);
  });

  it("shows an error it can't pin on one field at the top, and still keeps the wish", async () => {
    vi.mocked(addWish).mockResolvedValue({ error: "Something about the whole form." });
    await show(<WishListEditor groupId="group-1" items={[]} />);

    await type("What would you like?", "Cosy socks");
    await press("Add to my list");

    expect(alerts()).toEqual(["Something about the whole form."]);
    expect(container.querySelector("[role=alert]")?.getAttribute("data-slot")).toBe("alert");
    expect(valueOf("What would you like?")).toBe("Cosy socks");
    expect(field("What would you like?").hasAttribute("aria-invalid")).toBe(false);
  });

  it("still clears the form after a wish is added", async () => {
    vi.mocked(addWish).mockResolvedValue({ ok: true });
    await show(<WishListEditor groupId="group-1" items={[]} />);

    await type("What would you like?", "Cosy socks");
    await type("Link (optional)", "example.com/socks");
    await press("Add to my list");

    expect(addWish).toHaveBeenCalledTimes(1);
    expect(valueOf("What would you like?")).toBe("");
    expect(valueOf("Link (optional)")).toBe("");
    expect(alerts()).toEqual([]);
  });

  it("clears the error once a corrected wish is added", async () => {
    vi.mocked(addWish)
      .mockResolvedValueOnce({ error: LINK_ERROR, field: "url" })
      .mockResolvedValueOnce({ ok: true });
    await show(<WishListEditor groupId="group-1" items={[]} />);

    await type("What would you like?", "Cosy socks");
    await type("Link (optional)", "the one at Takealot");
    await press("Add to my list");
    expect(alerts()).toEqual([LINK_ERROR]);

    await type("Link (optional)", "");
    await press("Add to my list");

    expect(addWish).toHaveBeenCalledTimes(2);
    expect(alerts()).toEqual([]);
    expect(valueOf("What would you like?")).toBe("");
    expect(field("Link (optional)").hasAttribute("aria-invalid")).toBe(false);
  });

  it("still closes the edit form after a wish is saved", async () => {
    vi.mocked(updateWish).mockResolvedValue({ ok: true });
    await show(<WishListEditor groupId="group-1" items={[SOCKS]} />);

    await act(async () => container.querySelector<HTMLElement>('[aria-label="Edit Cosy socks"]')!.click());
    await press("Save");

    expect(updateWish).toHaveBeenCalledTimes(1);
    expect(button("Save")).toBeUndefined();
  });
});

describe("group form", () => {
  it("keeps a new group when the server rejects it", async () => {
    const action = vi.fn().mockResolvedValue({ error: DATE_ERROR, field: "exchangeDate" });
    await show(<GroupForm action={action} submitLabel="Create group" cancelHref="/groups" />);

    await type("Group name", "Van Zyl Christmas");
    await type("Spending limit", "About R300");
    await type("Gift exchange date", "2026-12-25");
    await type("Note for everyone", "After lunch");
    await press("Create group");

    expect(alerts()).toEqual([DATE_ERROR]);
    expect(action).toHaveBeenCalledTimes(1);
    expect(valueOf("Group name")).toBe("Van Zyl Christmas");
    expect(valueOf("Spending limit")).toBe("About R300");
    expect(valueOf("Gift exchange date")).toBe("2026-12-25");
    expect(valueOf("Note for everyone")).toBe("After lunch");
    expectPointedAt("Gift exchange date", DATE_ERROR);
  });

  it("keeps an edit to a group when the server rejects it, instead of going back to the saved group", async () => {
    const tooLong = "The spending limit can be at most 40 characters.";
    const action = vi.fn().mockResolvedValue({ error: tooLong, field: "budget" });
    const values = { name: "Family", budget: null, exchangeDate: null, note: null };
    await show(
      <GroupForm action={action} values={values} submitLabel="Save changes" cancelHref="/groups/1" />,
    );

    await type("Group name", "Van Zyl Christmas");
    await type("Spending limit", "About R300");
    await type("Note for everyone", "After lunch");
    await press("Save changes");

    expect(alerts()).toEqual([tooLong]);
    expect(valueOf("Group name")).toBe("Van Zyl Christmas");
    expect(valueOf("Spending limit")).toBe("About R300");
    expect(valueOf("Note for everyone")).toBe("After lunch");
    expectPointedAt("Spending limit", tooLong);
  });
});
