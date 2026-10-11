import { isDue, nextReachOutAfterContact } from "@/domain/dates";
import type { ISODate, Person } from "@/domain/types";
import type { PeopleRepository } from "./repositories";

export interface Reminder {
  personId: string;
  dueAt: ISODate;
  due: boolean;
}

export interface NotificationService {
  /** Remind me to reach out to `personId` on `date`. */
  schedule(personId: string, date: ISODate): Promise<void>;
  /** All upcoming and overdue reminders, soonest first. */
  list(): Promise<Reminder[]>;
  /** Contact happened: push the next reminder out by the person's cadence. */
  markDone(personId: string): Promise<Person>;
}

/**
 * MOCK: in-app only. There is no real push/OS notification; reminders are
 * derived from each person's nextReachOutAt so the data stays in one place.
 */
export class InAppNotificationService implements NotificationService {
  constructor(
    private people: PeopleRepository,
    private now: () => Date = () => new Date(),
  ) {}

  async schedule(personId: string, date: ISODate) {
    await this.people.update(personId, { nextReachOutAt: date });
  }

  async list(): Promise<Reminder[]> {
    const now = this.now();
    const people = await this.people.list();
    return people
      .map((p) => ({ personId: p.id, dueAt: p.nextReachOutAt, due: isDue(p, now) }))
      .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());
  }

  async markDone(personId: string) {
    const person = await this.people.get(personId);
    if (!person) throw new Error(`Person ${personId} not found`);
    return this.people.update(personId, {
      nextReachOutAt: nextReachOutAfterContact(person, this.now()),
    });
  }
}
