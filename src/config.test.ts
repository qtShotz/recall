import { describe, expect, it } from "vitest";
import { APP_NAME, PHONE_HEIGHT, PHONE_WIDTH } from "./config";

describe("config", () => {
  it("exposes a non-empty app name", () => {
    expect(APP_NAME.length).toBeGreaterThan(0);
  });

  it("targets a 390x844 phone viewport", () => {
    expect(PHONE_WIDTH).toBe(390);
    expect(PHONE_HEIGHT).toBe(844);
  });
});
