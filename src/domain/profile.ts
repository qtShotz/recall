import type { Link, LinkKind, Me, Person } from "./types";

/** Interests this person shares with me (case-insensitive, in their order). */
export function sharedInterests(person: Pick<Person, "interests">, me: Me): string[] {
  const mine = new Set(me.interests.map((i) => i.toLowerCase()));
  return person.interests.filter((i) => mine.has(i.toLowerCase()));
}

export interface Connection {
  person: Person;
  reason: string;
}

/**
 * People linked to `person`: who introduced them, who they introduced,
 * anyone with the same introducer, then anyone sharing an interest.
 * Strongest reason wins; each person appears once.
 */
export function connectedPeople(person: Person, all: Person[]): Connection[] {
  const out = new Map<string, Connection>();
  const add = (p: Person, reason: string) => {
    if (p.id !== person.id && !out.has(p.id)) out.set(p.id, { person: p, reason });
  };
  const lower = new Set(person.interests.map((i) => i.toLowerCase()));

  for (const p of all) {
    if (p.id === person.introducedById) add(p, "Introduced you");
    if (p.introducedById === person.id) add(p, `Introduced by ${person.name.split(" ")[0]}`);
  }
  if (person.introducedById) {
    for (const p of all) {
      if (p.introducedById === person.introducedById) add(p, "Same introducer");
    }
  }
  for (const p of all) {
    const shared = p.interests.filter((i) => lower.has(i.toLowerCase()));
    if (shared.length) add(p, `Both into ${shared[0]}`);
  }
  return [...out.values()];
}

const LINK_LABELS: Record<LinkKind, string> = {
  linkedin: "LinkedIn",
  tiktok: "TikTok",
  snapchat: "Snapchat",
  instagram: "Instagram",
  phone: "Phone",
  email: "Email",
  other: "Link",
};

export interface ResolvedLink {
  label: string;
  display: string;
  href: string;
  action: "Open" | "Call" | "Email";
  external: boolean;
}

const stripAt = (v: string) => v.replace(/^@/, "");
const ensureHttps = (v: string) => (/^https?:\/\//i.test(v) ? v : `https://${v}`);

/** Turns a stored link into something a real <a> can use. */
export function resolveLink(link: Link): ResolvedLink {
  const label = LINK_LABELS[link.kind];
  const v = link.value.trim();
  switch (link.kind) {
    case "phone":
      return {
        label,
        display: v,
        href: `tel:${v.replace(/[^\d+]/g, "")}`,
        action: "Call",
        external: false,
      };
    case "email":
      return { label, display: v, href: `mailto:${v}`, action: "Email", external: false };
    case "linkedin":
      return {
        label,
        display: v.replace(/^https?:\/\/(www\.)?/, ""),
        href: ensureHttps(v.includes("linkedin.com") ? v : `linkedin.com/in/${v}`),
        action: "Open",
        external: true,
      };
    case "tiktok":
      return {
        label,
        display: `@${stripAt(v)}`,
        href: v.includes("/") ? ensureHttps(v) : `https://www.tiktok.com/@${stripAt(v)}`,
        action: "Open",
        external: true,
      };
    case "instagram":
      return {
        label,
        display: `@${stripAt(v)}`,
        href: v.includes("/") ? ensureHttps(v) : `https://www.instagram.com/${stripAt(v)}`,
        action: "Open",
        external: true,
      };
    case "snapchat":
      return {
        label,
        display: `@${stripAt(v)}`,
        href: v.includes("/") ? ensureHttps(v) : `https://www.snapchat.com/add/${stripAt(v)}`,
        action: "Open",
        external: true,
      };
    default:
      return {
        label,
        display: v.replace(/^https?:\/\/(www\.)?/, ""),
        href: ensureHttps(v),
        action: "Open",
        external: true,
      };
  }
}

/**
 * The one list of cadence presets. `label` reads as a sentence
 * ("Every 2 weeks"), `short` fits a segmented control ("2 weeks").
 */
export const CADENCE_OPTIONS: { days: number; label: string; short: string }[] = [
  { days: 7, label: "Every week", short: "Weekly" },
  { days: 14, label: "Every 2 weeks", short: "2 weeks" },
  { days: 21, label: "Every 3 weeks", short: "3 weeks" },
  { days: 30, label: "Every month", short: "Monthly" },
  { days: 60, label: "Every 2 months", short: "2 months" },
];

export const cadenceOption = (days: number) => CADENCE_OPTIONS.find((o) => o.days === days);
