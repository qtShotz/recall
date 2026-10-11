import type { Link, Person } from "@/domain/types";
import type { LocationService } from "./location";
import type { PeopleRepository } from "./repositories";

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
  /** The person edits what they shared. */
  updateSelfAdded(id: string, payload: SelfAddPayload): Promise<Person>;
  /** The person removes themselves entirely. */
  removeSelfAdded(id: string): Promise<void>;
}

/**
 * MOCK: there is no server. The link points at a local route and
 * submissions write straight into the same local repository, stamped with
 * the submitter's current place (via LocationService) and time.
 */
export class LocalShareService implements ShareService {
  constructor(
    private people: PeopleRepository,
    private location: LocationService,
    private now: () => Date = () => new Date(),
    private origin: () => string = () =>
      typeof window === "undefined" ? "http://localhost:3000" : window.location.origin,
  ) {}

  async createAddMeLink(handle: string) {
    return `${this.origin()}/add/${encodeURIComponent(handle)}`;
  }

  async submitSelfAdded(payload: SelfAddPayload) {
    const now = this.now();
    const pos = await this.location.getCurrentPosition();
    const label = payload.whereMet?.trim() || (await this.location.reverseLabel(pos.lat, pos.lng));
    return this.people.create({
      ...clean(payload),
      metAt: now.toISOString(),
      place: { label, lat: pos.lat, lng: pos.lng },
      howMet: "Added themselves via my link",
      notes: "",
      source: "self-added",
      closeness: "new",
      cadenceDays: 21,
      nextReachOutAt: new Date(now.getTime() + 21 * 24 * 60 * 60 * 1000).toISOString(),
    });
  }

  async updateSelfAdded(id: string, payload: SelfAddPayload) {
    const person = await this.people.get(id);
    if (!person || person.source !== "self-added") throw new Error("Not a self-added person");
    return this.people.update(id, clean(payload));
  }

  async removeSelfAdded(id: string) {
    const person = await this.people.get(id);
    if (!person || person.source !== "self-added") throw new Error("Not a self-added person");
    await this.people.delete(id);
  }
}

/** Only what the person typed, trimmed; empty optional fields are dropped. */
function clean(payload: SelfAddPayload) {
  const bio = payload.bio?.trim();
  const links = (payload.links ?? [])
    .map((l) => ({ kind: l.kind, value: l.value.trim() }))
    .filter((l) => l.value);
  return {
    name: payload.name.trim(),
    interests: payload.interests.map((i) => i.trim().toLowerCase()).filter(Boolean),
    bio: bio || undefined,
    links: links.length ? links : undefined,
  };
}
