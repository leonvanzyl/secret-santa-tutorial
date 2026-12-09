import { describe, expect, it } from "vitest";
import { dateOnly, FormError, link, text } from "./validation";

const form = (url: string) => {
  const data = new FormData();
  data.set("url", url);
  return data;
};

describe("wish list links", () => {
  it("accepts a shop link and adds https:// when it's missing", () => {
    expect(link(form("example.com/socks"), "url")).toBe("https://example.com/socks");
    expect(link(form("https://shop.example.co.uk/item?id=1"), "url")).toBe(
      "https://shop.example.co.uk/item?id=1",
    );
  });

  it("treats an empty link as no link", () => {
    expect(link(form("  "), "url")).toBeNull();
  });

  it("refuses anything that isn't a web link, so it can't run script when clicked", () => {
    for (const bad of ["javascript:alert(1)", "data:text/html,hi", "not a link"]) {
      expect(() => link(form(bad), "url")).toThrow(FormError);
    }
  });

  it("says which field was wrong, so the form can point at it", () => {
    expect(() => link(form("the one at Takealot"), "url")).toThrow(
      expect.objectContaining({ field: "url" }),
    );
    const long = new FormData();
    long.set("note", "x".repeat(301));
    expect(() => text(long, "note", "The note", 300)).toThrow(
      expect.objectContaining({ field: "note", message: "The note can be at most 300 characters." }),
    );
    const date = new FormData();
    date.set("exchangeDate", "25/12/2026");
    expect(() => dateOnly(date, "exchangeDate")).toThrow(
      expect.objectContaining({ field: "exchangeDate" }),
    );
  });
});
