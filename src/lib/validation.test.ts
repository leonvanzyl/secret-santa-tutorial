import { describe, expect, it } from "vitest";
import { FormError, link } from "./validation";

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
});
