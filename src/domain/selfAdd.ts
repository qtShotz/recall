import type { Link, LinkKind, Person } from "./types";

export const BIO_MAX = 160;

/** Interests offered as chips on the public page. */
export const STARTER_INTERESTS = ["tennis", "film", "boba", "music", "startups", "gaming", "hiking", "coffee"];

/**
 * All rows are plain text inputs: `type="url"` / `type="email"` would let
 * the browser block submission ("Please enter a URL" for linkedin.com/in/x),
 * and validation here is a hint, never a block. `inputMode` still picks the
 * right keyboard on phones.
 */
export const LINK_KINDS: {
  kind: LinkKind;
  label: string;
  placeholder: string;
  inputMode: "text" | "url" | "tel" | "email";
}[] = [
  { kind: "linkedin", label: "LinkedIn", placeholder: "linkedin.com/in/you", inputMode: "url" },
  { kind: "snapchat", label: "Snapchat", placeholder: "@username", inputMode: "text" },
  { kind: "tiktok", label: "TikTok", placeholder: "@username", inputMode: "text" },
  { kind: "instagram", label: "Instagram", placeholder: "@username", inputMode: "text" },
  { kind: "phone", label: "Phone number", placeholder: "(555) 014-2290", inputMode: "tel" },
  { kind: "email", label: "Email", placeholder: "you@school.edu", inputMode: "email" },
  { kind: "other", label: "Other link", placeholder: "https://…", inputMode: "url" },
];

/** Rows shown before the person adds any. Empty: they add "+ LinkedIn" etc. only if they want to. */
export const DEFAULT_LINK_KINDS: LinkKind[] = [];

export const linkLabel = (kind: LinkKind) => LINK_KINDS.find((k) => k.kind === kind)?.label ?? "Link";

/**
 * Light validation: a hint when a filled-in value looks off, never a block.
 * Empty values are always fine.
 */
export function linkHint(link: Link): string | undefined {
  const v = link.value.trim();
  if (!v) return undefined;
  switch (link.kind) {
    case "phone":
      return v.replace(/\D/g, "").length >= 7 ? undefined : "That doesn't look like a full phone number";
    case "email":
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? undefined : "That doesn't look like an email";
    case "linkedin":
      return /linkedin\.com\/|^[\w-]+$/i.test(v) ? undefined : "Use your LinkedIn URL or username";
    case "other":
      return /^(https?:\/\/)?[\w-]+(\.[\w-]+)+/i.test(v) ? undefined : "That doesn't look like a link";
    default:
      return /^@?[\w.]+$/.test(v) || /\./.test(v) ? undefined : "Use your username or profile link";
  }
}

/** "bio, LinkedIn, Snapchat" — what a self-added person chose to share. */
export function sharedSummary(person: Pick<Person, "bio" | "links" | "interests">): string {
  const parts: string[] = [];
  if (person.bio) parts.push("bio");
  for (const l of person.links ?? []) parts.push(linkLabel(l.kind));
  if (parts.length === 0 && person.interests.length) parts.push(`${person.interests.length} interests`);
  return parts.length ? parts.join(", ") : "name only";
}

/** "recall.app/abe" for display: no protocol, no trailing slash. */
export function displayLink(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}
