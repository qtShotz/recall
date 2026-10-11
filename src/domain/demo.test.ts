import { describe, expect, it } from "vitest";
import { seedIntros } from "@/services/seed";
import { backupFilename } from "./backup";
import { WELCOME_CARDS, simulatedReplies } from "./demo";
import { confirmsDeleteEverything } from "./privacy";

const now = new Date("2026-10-11T12:00:00.000Z");

describe("simulatedReplies", () => {
  it("answers only the sides still pending", () => {
    const patches = simulatedReplies(seedIntros(now));
    expect(patches).toEqual([{ id: "i_jake_amir", patch: { statusB: "yes" } }]);
  });

  it("returns nothing when every intro is settled", () => {
    const settled = seedIntros(now).map((i) => ({ ...i, statusA: "yes" as const, statusB: "no" as const }));
    expect(simulatedReplies(settled)).toEqual([]);
  });

  it("answers both sides of a brand-new proposal", () => {
    const [intro] = seedIntros(now);
    const fresh = { ...intro, statusA: "pending" as const, statusB: "pending" as const };
    expect(simulatedReplies([fresh], "no")).toEqual([{ id: intro.id, patch: { statusA: "no", statusB: "no" } }]);
  });
});

describe("confirmsDeleteEverything", () => {
  it("needs the exact word, ignoring surrounding whitespace", () => {
    expect(confirmsDeleteEverything("DELETE")).toBe(true);
    expect(confirmsDeleteEverything("  DELETE ")).toBe(true);
    expect(confirmsDeleteEverything("delete")).toBe(false);
    expect(confirmsDeleteEverything("DELETE everything")).toBe(false);
    expect(confirmsDeleteEverything("")).toBe(false);
  });
});

describe("backupFilename", () => {
  it("uses the local calendar date", () => {
    expect(backupFilename(new Date(2026, 9, 5, 23, 30))).toBe("recall-export-2026-10-05.json");
    expect(backupFilename(new Date(2026, 0, 1), "Recall")).toBe("recall-export-2026-01-01.json");
  });
});

describe("WELCOME_CARDS", () => {
  it("has the four cards in order", () => {
    expect(WELCOME_CARDS.map((c) => c.key)).toEqual(["what", "capture", "reminders", "privacy"]);
  });
});
