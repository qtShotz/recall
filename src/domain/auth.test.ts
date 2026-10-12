import { describe, expect, it } from "vitest";
import { isValidEmail } from "./auth";

describe("isValidEmail", () => {
  it("accepts ordinary addresses and rejects the obvious", () => {
    expect(isValidEmail("abe@school.edu")).toBe(true);
    expect(isValidEmail("  abe@school.edu ")).toBe(true);
    expect(isValidEmail("abe")).toBe(false);
    expect(isValidEmail("abe@")).toBe(false);
    expect(isValidEmail("")).toBe(false);
  });
});
