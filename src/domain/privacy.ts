/** The promises on the Privacy screen. Bold lead, then the plain-English rest. */
export const PRIVACY_PROMISES: { lead: string; rest: string }[] = [
  { lead: "Only you see your notes.", rest: "People you add never see what you wrote about them." },
  { lead: "No one is told you added them,", rest: "unless they added themselves with your QR code." },
  { lead: "Intros need two yeses.", rest: "Nothing is shared between friends without both agreeing." },
  { lead: "You dictate your own notes.", rest: "Recall never records other people's conversations." },
];

/** What must be typed, exactly, to delete everything. */
export const DELETE_WORD = "DELETE";

export function confirmsDeleteEverything(input: string): boolean {
  return input.trim() === DELETE_WORD;
}
