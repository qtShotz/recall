import type { Link, Person } from "@/domain/types";
import type { PeopleRepository } from "./repositories";
import { DEMO_PLACES } from "./seed";

/** What someone fills in on the public "add me" page. */
export interface SelfAddPayload {
  name: string;
  bio?: string;
  interests: string[];
  links?: Link[];
  /** Free text, e.g. "Dorm mixer". */
  whereMet?: string;
}

export interface ShareService {
  /** A link to hand out so people can add themselves to your notebook. */
  createAddMeLink(handle: string): Promise<string>;
  /** Called from the add-me page; creates a `source: "self-added"` person. */
  submitSelfAdded(payload: SelfAddPayload): Promise<Person>;
}

/**
 * MOCK: there is no server. The link points at a local route and
 * submissions write straight into the same local repository.
 */
export class LocalShareService implements ShareService {
  constructor(
    private people: PeopleRepository,
    private now: () => Date = () => new Date(),
    private origin: () => string = () =>
      typeof window === "undefined" ? "http://localhost:3000" : window.location.origin,
  ) {}

  async createAddMeLink(handle: string) {
    return `${this.origin()}/add/${encodeURIComponent(handle)}`;
  }

  async submitSelfAdded(payload: SelfAddPayload) {
    const now = this.now();
    return this.people.create({
      name: payload.name.trim(),
      metAt: now.toISOString(),
      place: payload.whereMet ? { label: payload.whereMet } : DEMO_PLACES.studentUnion,
      howMet: "Added themselves via my link",
      interests: payload.interests,
      notes: "",
      bio: payload.bio,
      links: payload.links,
      source: "self-added",
      closeness: "new",
      cadenceDays: 21,
      nextReachOutAt: new Date(now.getTime() + 21 * 24 * 60 * 60 * 1000).toISOString(),
    });
  }
}
