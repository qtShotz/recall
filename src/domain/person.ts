import { addDays } from "./dates";
import type { ISODate, NewPerson, Place } from "./types";

/** What the capture and review forms collect. */
export interface CaptureInput {
  name: string;
  metAt: ISODate;
  place: Place;
  howMet: string;
  introducedById?: string;
  interests: string[];
  cadenceDays: number;
  notes: string;
}

/**
 * Builds the person to save from a capture. The one place that decides the
 * defaults for someone you just met: new closeness, first reach-out one
 * cadence from now, and fallbacks for blank place / how.
 */
export function newPersonFromCapture(input: CaptureInput, now: Date): NewPerson {
  return {
    name: input.name.trim(),
    metAt: input.metAt,
    place: input.place.label.trim() ? input.place : { label: "Somewhere" },
    howMet: input.howMet.trim() || "Just met",
    introducedById: input.introducedById,
    interests: input.interests,
    notes: input.notes.trim(),
    source: "me",
    closeness: "new",
    cadenceDays: input.cadenceDays,
    nextReachOutAt: addDays(now, input.cadenceDays).toISOString(),
  };
}
