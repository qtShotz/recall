import { describe, expect, it } from "vitest";
import { ME, seedPeople } from "@/services/seed";
import { cadenceLabel, relativePast } from "./dates";
import { connectedPeople, resolveLink, sharedInterests } from "./profile";

const now = new Date("2026-10-11T12:00:00.000Z");
const people = seedPeople(now);
const byId = (id: string) => people.find((p) => p.id === id)!;

describe("sharedInterests", () => {
  it("returns the person's interests that I also have", () => {
    expect(sharedInterests(byId("p_jake"), ME)).toEqual(["boba", "podcasts", "tennis"]);
    expect(sharedInterests({ interests: ["Knitting"] }, ME)).toEqual([]);
  });
});

describe("connectedPeople", () => {
  it("lists introducer first, then shared interests, each person once", () => {
    const conns = connectedPeople(byId("p_jake"), people);
    expect(conns[0].person.id).toBe("p_priya");
    expect(conns[0].reason).toBe("Introduced you");
    const ids = conns.map((c) => c.person.id);
    expect(ids).toContain("p_marcus"); // tennis
    expect(ids).toContain("p_amir"); // robotics
    expect(ids).not.toContain("p_jake");
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("marks people this person introduced", () => {
    const conns = connectedPeople(byId("p_priya"), people);
    expect(conns.find((c) => c.person.id === "p_jake")?.reason).toBe("Introduced by Priya");
  });
});

describe("resolveLink", () => {
  it("uses tel:/mailto: for phone and email", () => {
    expect(resolveLink({ kind: "phone", value: "(555) 014-2290" })).toMatchObject({
      href: "tel:5550142290",
      action: "Call",
      external: false,
    });
    expect(resolveLink({ kind: "email", value: "a@b.co" })).toMatchObject({
      href: "mailto:a@b.co",
      action: "Email",
    });
  });

  it("builds profile URLs from handles and keeps full URLs", () => {
    expect(resolveLink({ kind: "linkedin", value: "linkedin.com/in/amir" }).href).toBe(
      "https://linkedin.com/in/amir",
    );
    expect(resolveLink({ kind: "tiktok", value: "@amir" })).toMatchObject({
      href: "https://www.tiktok.com/@amir",
      display: "@amir",
    });
    expect(resolveLink({ kind: "instagram", value: "amir.t" }).href).toBe(
      "https://www.instagram.com/amir.t",
    );
    expect(resolveLink({ kind: "snapchat", value: "amir.t" }).href).toBe(
      "https://www.snapchat.com/add/amir.t",
    );
    expect(resolveLink({ kind: "other", value: "https://amir.dev" }).display).toBe("amir.dev");
  });
});

describe("date labels", () => {
  it("describes how long ago someone was met", () => {
    expect(relativePast(now.toISOString(), now)).toBe("today");
    expect(relativePast(new Date("2026-10-10T12:00:00.000Z").toISOString(), now)).toBe("yesterday");
    expect(relativePast(byId("p_amir").metAt, now)).toBe("5 days ago");
    expect(relativePast(byId("p_jake").metAt, now)).toBe("2 weeks ago");
    expect(relativePast(byId("p_dana").metAt, now)).toBe("6 weeks ago");
  });

  it("labels cadences", () => {
    expect(cadenceLabel(7)).toBe("every week");
    expect(cadenceLabel(14)).toBe("every 2 weeks");
    expect(cadenceLabel(30)).toBe("every month");
    expect(cadenceLabel(45)).toBe("every 45 days");
  });
});
