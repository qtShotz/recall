"use client";

import { Plus, X } from "lucide-react";
import { useState } from "react";
import { inputClass } from "@/components/BottomSheet";
import {
  BIO_MAX,
  DEFAULT_LINK_KINDS,
  LINK_KINDS,
  STARTER_INTERESTS,
  linkHint,
} from "@/domain/selfAdd";
import type { Link, LinkKind } from "@/domain/types";
import type { SelfAddPayload } from "@/services/share";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export interface SelfAddValues {
  name: string;
  interests: string[];
  bio: string;
  links: Link[];
}

export const emptyValues = (): SelfAddValues => ({
  name: "",
  interests: [],
  bio: "",
  links: DEFAULT_LINK_KINDS.map((kind) => ({ kind, value: "" })),
});

export const toPayload = (v: SelfAddValues): SelfAddPayload => ({
  name: v.name,
  interests: v.interests,
  bio: v.bio,
  links: v.links,
});

/** The form the other person fills in. Only the name is required. */
export function SelfAddForm({
  hostFirstName,
  values,
  onChange,
}: {
  hostFirstName: string;
  values: SelfAddValues;
  onChange: (next: SelfAddValues) => void;
}) {
  const [adding, setAdding] = useState(false);
  const [newInterest, setNewInterest] = useState("");
  const set = (patch: Partial<SelfAddValues>) => onChange({ ...values, ...patch });

  const toggleInterest = (i: string) =>
    set({
      interests: values.interests.includes(i)
        ? values.interests.filter((x) => x !== i)
        : [...values.interests, i],
    });
  const addInterest = () => {
    const v = newInterest.trim().toLowerCase();
    if (v && !values.interests.includes(v)) set({ interests: [...values.interests, v] });
    setNewInterest("");
    setAdding(false);
  };

  const chips = Array.from(new Set([...STARTER_INTERESTS, ...values.interests]));
  const presentKinds = new Set(values.links.map((l) => l.kind));
  const addable = LINK_KINDS.filter((k) => !presentKinds.has(k.kind));
  const setLink = (idx: number, value: string) =>
    set({ links: values.links.map((l, i) => (i === idx ? { ...l, value } : l)) });
  const removeLink = (idx: number) => set({ links: values.links.filter((_, i) => i !== idx) });
  const addLink = (kind: LinkKind) => set({ links: [...values.links, { kind, value: "" }] });

  return (
    <div className="flex flex-col gap-4">
      <div>
        <label htmlFor="sa-name" className="mb-2 block font-heading text-base font-bold">
          Your name
        </label>
        <input
          id="sa-name"
          value={values.name}
          onChange={(e) => set({ name: e.target.value })}
          required
          autoComplete="name"
          placeholder="First and last"
          className={inputClass}
        />
      </div>

      <div>
        <p className="mb-2 font-heading text-base font-bold">
          What are you into? <span className="font-sans text-sm font-normal text-muted">(optional)</span>
        </p>
        <ul className="flex flex-wrap gap-2" aria-label="Interests">
          {chips.map((i) => {
            const on = values.interests.includes(i);
            return (
              <li key={i}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleInterest(i)}
                  className={`inline-flex min-h-11 items-center rounded-full border px-4 text-base font-medium ${
                    on ? "border-brand bg-brand text-white" : "border-line bg-card text-ink"
                  }`}
                >
                  {cap(i)}
                </button>
              </li>
            );
          })}
          <li>
            {adding ? (
              <input
                autoFocus
                value={newInterest}
                onChange={(e) => setNewInterest(e.target.value)}
                onBlur={addInterest}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addInterest();
                  }
                  if (e.key === "Escape") setAdding(false);
                }}
                placeholder="Interest"
                aria-label="New interest"
                className="min-h-11 w-32 rounded-full border border-brand bg-card px-4 text-base"
              />
            ) : (
              <button
                type="button"
                onClick={() => setAdding(true)}
                className="inline-flex min-h-11 items-center gap-1 rounded-full bg-card ring-1 ring-line text-muted shadow-card px-4 text-base font-medium text-muted"
              >
                <Plus aria-hidden className="size-4" />
                Add
              </button>
            )}
          </li>
        </ul>
      </div>

      <div>
        <div className="mb-2 flex items-baseline justify-between">
          <label htmlFor="sa-bio" className="font-heading text-base font-bold">
            About you <span className="font-sans text-sm font-normal text-muted">(optional)</span>
          </label>
          <span className="text-sm text-muted" aria-live="polite">
            {values.bio.length} / {BIO_MAX}
          </span>
        </div>
        <textarea
          id="sa-bio"
          value={values.bio}
          onChange={(e) => set({ bio: e.target.value.slice(0, BIO_MAX) })}
          maxLength={BIO_MAX}
          rows={2}
          placeholder="A line or two in your own words"
          className={inputClass}
        />
      </div>

      <div>
        <p className="mb-2 font-heading text-base font-bold">
          Links and contact{" "}
          <span className="font-sans text-sm font-normal text-muted">
            (optional · add only what you want to share)
          </span>
        </p>
        <ul className="flex flex-col gap-2">
          {values.links.map((l, idx) => {
            const meta = LINK_KINDS.find((k) => k.kind === l.kind)!;
            const hint = linkHint(l);
            const id = `sa-link-${l.kind}`;
            return (
              <li key={l.kind} className="rounded-2xl bg-background px-4 py-2">
                <div className="flex items-center gap-3">
                  <label htmlFor={id} className="w-24 shrink-0 font-heading text-base font-bold">
                    {meta.label}
                  </label>
                  <input
                    id={id}
                    type="text"
                    inputMode={meta.inputMode}
                    autoCapitalize="off"
                    autoCorrect="off"
                    value={l.value}
                    onChange={(e) => setLink(idx, e.target.value)}
                    placeholder={meta.placeholder}
                    aria-describedby={hint ? `${id}-hint` : undefined}
                    className="min-h-11 min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-muted focus-visible:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeLink(idx)}
                    aria-label={`Remove ${meta.label}`}
                    className="-mr-2 flex size-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-card hover:text-ink"
                  >
                    <X aria-hidden className="size-4" />
                  </button>
                </div>
                {hint && (
                  <p id={`${id}-hint`} className="pb-1 text-sm text-amber-text">
                    {hint}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
        {addable.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-2" aria-label="Add a link">
            {addable.map((k) => (
              <li key={k.kind}>
                <button
                  type="button"
                  onClick={() => addLink(k.kind)}
                  className="inline-flex min-h-11 items-center gap-1 rounded-full bg-card ring-1 ring-line text-muted shadow-card px-4 text-base font-medium text-ink"
                >
                  <Plus aria-hidden className="size-4" />
                  {k.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-card bg-brand-tint p-4 text-base text-brand-dark">
        <strong>Your privacy.</strong> You choose what {hostFirstName} sees. Their private notes stay with them.
        You can edit or remove yourself any time.
      </div>
    </div>
  );
}
