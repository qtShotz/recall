import { isDue, nextReachOutAfterContact } from "@/domain/dates";
import type { AppReminder, ISODate, Person } from "@/domain/types";
import type { PeopleRepository, ReminderRepository } from "./repositories";

export interface Reminder {
  personId: string;
  dueAt: ISODate;
  due: boolean;
}

export interface NotificationService {
  /** Remind me to reach out to `personId` on `date`. */
  schedule(personId: string, date: ISODate): Promise<void>;
  /** All upcoming and overdue per-person reminders, soonest first. */
  list(): Promise<Reminder[]>;
  /** Contact happened: push the next reminder out by the person's cadence. */
  markDone(personId: string): Promise<Person>;
  /** A general reminder, e.g. "Finish your mixer notes" at 9 PM. */
  remind(title: string, at: ISODate, href?: string): Promise<AppReminder>;
  listReminders(): Promise<AppReminder[]>;
  dismissReminder(id: string): Promise<void>;
  /** Remove every reminder matching the predicate (e.g. all for one href). */
  dismissWhere(predicate: (r: AppReminder) => boolean): Promise<void>;
}

/**
 * MOCK: in-app only. There is no real push/OS notification; per-person
 * reminders are derived from nextReachOutAt and general reminders live in
 * the local repository and show as a banner on the People screen.
 */
export class InAppNotificationService implements NotificationService {
  constructor(
    private people: PeopleRepository,
    private reminders: ReminderRepository,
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

  async remind(title: string, at: ISODate, href?: string) {
    // One reminder per (title, destination): re-scheduling replaces the old
    // one, but two people with the same first name don't collide.
    await this.dismissWhere((r) => r.title === title && r.href === href);
    return this.reminders.create({ title, at, href });
  }

  async dismissWhere(predicate: (r: AppReminder) => boolean) {
    for (const r of await this.reminders.list()) {
      if (predicate(r)) await this.reminders.delete(r.id);
    }
  }

  listReminders() {
    return this.reminders.list();
  }

  dismissReminder(id: string) {
    return this.reminders.delete(id);
  }
}
