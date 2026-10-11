import { describe, expect, it } from "vitest";
import { formatElapsed, parseUtterance, tonightAt9pm } from "./mixer";

describe("parseUtterance", () => {
  it("splits 'Name, fact'", () => {
    expect(parseUtterance("Dana, drums in band")).toEqual({ name: "Dana", fact: "drums in band" });
    expect(parseUtterance("Jake Moreno, podcast about campus startups.")).toEqual({
      name: "Jake Moreno",
      fact: "podcast about campus startups",
    });
  });

  it("accepts lowercase speech transcripts and three-word names", () => {
    expect(parseUtterance("dana, drums in band")).toEqual({ name: "Dana", fact: "drums in band" });
    expect(parseUtterance("Dana Kim Lee, drums in band")).toEqual({
      name: "Dana Kim Lee",
      fact: "drums in band",
    });
    expect(parseUtterance("the guy in red, drone team")).toEqual({
      fact: "the guy in red, drone team",
    });
  });

  it("handles a name without a comma", () => {
    expect(parseUtterance("Dana plays drums")).toEqual({ name: "Dana", fact: "plays drums" });
    expect(parseUtterance("Priya who runs film club")).toEqual({
      name: "Priya",
      fact: "runs film club",
    });
  });

  it("flags utterances with no clear name", () => {
    expect(parseUtterance("tall guy, sophomore, drone team")).toEqual({
      fact: "tall guy, sophomore, drone team",
    });
    expect(parseUtterance("the one with the red jacket")).toEqual({
      fact: "the one with the red jacket",
    });
    expect(parseUtterance("")).toEqual({ fact: "" });
  });
});

describe("formatElapsed", () => {
  it("formats minutes and hours", () => {
    expect(formatElapsed(0)).toBe("0m");
    expect(formatElapsed(12 * 60_000)).toBe("12m");
    expect(formatElapsed(72 * 60_000 + 5000)).toBe("1h 12m");
  });
});

describe("tonightAt9pm", () => {
  it("picks 21:00 today before 9 PM and tomorrow after", () => {
    const afternoon = new Date(2026, 9, 11, 16, 12);
    const t = new Date(tonightAt9pm(afternoon));
    expect(t.getHours()).toBe(21);
    expect(t.getDate()).toBe(11);

    const late = new Date(2026, 9, 11, 22, 0);
    const n = new Date(tonightAt9pm(late));
    expect(n.getHours()).toBe(21);
    expect(n.getDate()).toBe(12);
  });
});
