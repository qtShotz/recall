import { describe, expect, it } from "vitest";
import { isValidEmail, nameFromEmail } from "./auth";

describe("isValidEmail", () => {
  it("accepts ordinary addresses and rejects the obvious", () => {
    expect(isValidEmail("abe@school.edu")).toBe(true);
    expect(isValidEmail("  abe@school.edu ")).toBe(true);
    expect(isValidEmail("abe")).toBe(false);
    expect(isValidEmail("abe@")).toBe(false);
    expect(isValidEmail("")).toBe(false);
  });
});

describe("nameFromEmail", () => {
  it("takes the first word of the local part, capitalised", () => {
    expect(nameFromEmail("abe@school.edu")).toBe("Abe");
    expect(nameFromEmail("priya.shah@x.io")).toBe("Priya");
    expect(nameFromEmail("jake_m@x.io")).toBe("Jake");
    expect(nameFromEmail("@x.io")).toBeUndefined();
  });
});
