import { describe, expect, it } from "vitest";
import { LocalStore, STORAGE_KEY } from "./repositories";
import { MemoryStorage } from "./storage";

const now = new Date("2026-10-11T12:00:00.000Z");
const make = (storage = new MemoryStorage()) => ({ storage, store: new LocalStore(storage, () => now) });

describe("LocalStore seeding", () => {
  it("seeds demo data once and keeps an emptied notebook empty", async () => {
    const { storage, store } = make();
    await store.seed();
    expect((await store.people.list()).length).toBeGreaterThan(0);

    for (const p of await store.people.list()) await store.people.delete(p.id);
    expect(await store.people.list()).toEqual([]);

    // A fresh store over the same storage must not reseed.
    const again = new LocalStore(storage, () => now);
    await again.seed();
    expect(await again.people.list()).toEqual([]);
  });

  it("keeps people captured before the first seed (e.g. a self-add via the public page)", async () => {
    const { store } = make();
    const noor = await store.people.create({
      name: "Noor Haddad",
      metAt: now.toISOString(),
      place: { label: "Dorm mixer" },
      howMet: "Added themselves via my link",
      interests: ["tennis"],
      notes: "",
      source: "self-added",
      closeness: "new",
      cadenceDays: 21,
      nextReachOutAt: now.toISOString(),
    });
    await store.seed();
    const ids = (await store.people.list()).map((p) => p.id);
    expect(ids).toContain(noor.id);
    expect(ids).toContain("p_jake");
  });

  it("treats a pre-`seeded` document with people as already seeded", async () => {
    const storage = new MemoryStorage();
    storage.set(STORAGE_KEY, JSON.stringify({ people: [{ id: "x", name: "X" }] }));
    const store = new LocalStore(storage, () => now);
    await store.seed();
    expect((await store.people.list()).map((p) => p.id)).toEqual(["x"]);
  });

  it("clear() empties the notebook, keeps it empty on reload and keeps demo prefs", async () => {
    const { storage, store } = make();
    await store.seed();
    await store.settings.update({ showMockBadges: true, welcomeSeenAt: now.toISOString(), faceLock: true });
    await store.clear();
    expect(await store.people.list()).toEqual([]);
    expect(await store.intros.list()).toEqual([]);

    const again = new LocalStore(storage, () => now);
    await again.seed();
    expect(await again.people.list()).toEqual([]);
    const settings = await again.settings.get();
    expect(settings.showMockBadges).toBe(true);
    expect(settings.welcomeSeenAt).toBe(now.toISOString());
    expect(settings.faceLock).toBe(false); // data-ish settings go back to defaults
  });

  it("reset() always restores the demo data", async () => {
    const { store } = make();
    await store.seed();
    for (const p of await store.people.list()) await store.people.delete(p.id);
    await store.reset();
    expect((await store.people.list()).length).toBeGreaterThan(0);
  });
});

describe("LocalStore people", () => {
  it("clears introducedById on others when a person is deleted", async () => {
    const { store } = make();
    await store.seed();
    expect((await store.people.get("p_jake"))?.introducedById).toBe("p_priya");
    await store.people.delete("p_priya");
    expect((await store.people.get("p_jake"))?.introducedById).toBeUndefined();
  });

  it("updateMany applies all patches with a single change notification", async () => {
    const { store } = make();
    await store.seed();
    let notifications = 0;
    store.subscribe(() => notifications++);
    await store.people.updateMany([
      { id: "p_jake", patch: { cadenceDays: 99 } },
      { id: "p_priya", patch: { cadenceDays: 98 } },
    ]);
    expect(notifications).toBe(1);
    expect((await store.people.get("p_jake"))?.cadenceDays).toBe(99);
    expect((await store.people.get("p_priya"))?.cadenceDays).toBe(98);
  });
});
