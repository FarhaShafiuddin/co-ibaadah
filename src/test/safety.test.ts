import { describe, expect, it } from "vitest";

import { checkMessage, findContactInfo } from "@/lib/safety";

describe("off-platform contact blocker", () => {
  it("blocks links", () => {
    expect(findContactInfo("join me at https://chat.example/abc")).toBe("link");
    expect(findContactInfo("find me on www.mysite.org")).toBe("link");
    expect(findContactInfo("my page is mysite.com")).toBe("link");
  });

  it("blocks email addresses", () => {
    expect(findContactInfo("write to sara@example.com")).toBe("email");
  });

  it("blocks social handles", () => {
    expect(findContactInfo("add me @sara_reads")).toBe("handle");
  });

  it("blocks phone numbers", () => {
    expect(findContactInfo("call +1 (555) 123-4567")).toBe("phone");
    expect(findContactInfo("text 5551234567")).toBe("phone");
  });

  it("allows ordinary worship messages", () => {
    expect(checkMessage("Complete 5 pages of Surah Al-Baqarah")).toEqual({ ok: true });
    expect(checkMessage("Reflecting on ayah 2:255 and 100 istighfar")).toEqual({ ok: true });
  });

  it("caps the closing dua at 100 characters", () => {
    expect(checkMessage("a".repeat(100), 100).ok).toBe(true);
    expect(checkMessage("a".repeat(101), 100).ok).toBe(false);
  });
});
