import { describe, expect, it } from "vitest";
import { seedPeople } from "@/services/seed";
import { displayLink, linkHint, sharedSummary } from "./selfAdd";

describe("linkHint", () => {
  it("never complains about an empty field", () => {
    expect(linkHint({ kind: "phone", value: "" })).toBeUndefined();
    expect(linkHint({ kind: "email", value: "   " })).toBeUndefined();
  });

  it("hints lightly on odd phone, email and link values", () => {
    expect(linkHint({ kind: "phone", value: "(555) 014-2290" })).toBeUndefined();
    expect(linkHint({ kind: "phone", value: "12" })).toMatch(/phone/);
    expect(linkHint({ kind: "email", value: "a@b.co" })).toBeUndefined();
    expect(linkHint({ kind: "email", value: "not an email" })).toMatch(/email/);
    expect(linkHint({ kind: "linkedin", value: "linkedin.com/in/amir" })).toBeUndefined();
    expect(linkHint({ kind: "linkedin", value: "amir-t" })).toBeUndefined();
    expect(linkHint({ kind: "linkedin", value: "hello there" })).toMatch(/LinkedIn/);
    expect(linkHint({ kind: "snapchat", value: "@amir.t" })).toBeUndefined();
    expect(linkHint({ kind: "other", value: "amir.dev" })).toBeUndefined();
    expect(linkHint({ kind: "other", value: "nope" })).toMatch(/link/);
  });
});

describe("sharedSummary / displayLink", () => {
  it("summarises what a self-added person shared", () => {
    const amir = seedPeople(new Date())[5];
    expect(sharedSummary(amir)).toBe("bio, LinkedIn, Snapchat, Phone number");
    expect(sharedSummary({ interests: ["x", "y"] })).toBe("2 interests");
    expect(sharedSummary({ interests: [] })).toBe("name only");
  });

  it("shortens the link for display", () => {
    expect(displayLink("http://localhost:3000/add/abe")).toBe("localhost:3000/add/abe");
    expect(displayLink("https://recall.app/add/abe/")).toBe("recall.app/add/abe");
  });
});
