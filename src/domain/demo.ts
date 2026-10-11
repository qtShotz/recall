import type { Intro, IntroStatus, Patch } from "./types";

/**
 * MOCK: "Simulate intro replies". Every side still waiting answers yes, so
 * pending intros become connections. Returns the patches to apply.
 */
export function simulatedReplies(
  intros: Intro[],
  answer: IntroStatus = "yes",
): { id: string; patch: Patch<Intro> }[] {
  return intros
    .filter((i) => i.statusA === "pending" || i.statusB === "pending")
    .map((i) => ({
      id: i.id,
      patch: {
        ...(i.statusA === "pending" ? { statusA: answer } : {}),
        ...(i.statusB === "pending" ? { statusB: answer } : {}),
      },
    }));
}

/** The first-run welcome, one card each. Icons are picked by `key` in the UI. */
export const WELCOME_CARDS: { key: "what" | "capture" | "reminders" | "privacy"; title: string; body: string }[] = [
  {
    key: "what",
    title: "A private notebook for the people you meet",
    body: "Not a feed. Not a network. Just your own notes on who you met, where, and what you talked about.",
  },
  {
    key: "capture",
    title: "Capture someone in ten seconds",
    body: "Right after you meet them, say or type a line. Recall fills in the name, place, how you met and interests.",
  },
  {
    key: "reminders",
    title: "Reminders to reach out",
    body: "Pick how often you want a nudge. Recall suggests what to say from their interests and what's going on for them.",
  },
  {
    key: "privacy",
    title: "Only you see any of it",
    body: "Nobody is told you added them. Intros need two yeses. Export or delete everything whenever you like.",
  },
];
