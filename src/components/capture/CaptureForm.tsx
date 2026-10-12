"use client";

import { ChevronRight, LocateFixed, Plus, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { BottomSheet, inputClass, primaryButton } from "@/components/BottomSheet";
import { Avatar } from "@/components/Avatar";
import { formatMetAt } from "@/domain/mixer";
import { CADENCE_OPTIONS, cadenceOption } from "@/domain/profile";
import type { ISODate, Person, Place } from "@/domain/types";
import { MockBadge } from "../MockBadge";

export interface CaptureValues {
  name: string;
  metAt: ISODate;
  place: Place;
  /** True while the place came from the location service, not the user. */
  placeAuto: boolean;
  howMet: string;
  introducedById?: string;
  interests: string[];
  cadenceDays: number;
  notes: string;
}

/** Quick presets for a new person; the full list lives in domain/profile. */
const CADENCES = CADENCE_OPTIONS.filter((o) => [7, 14, 30].includes(o.days));

export function cadenceText(days: number) {
  return cadenceOption(days)?.label ?? `Every ${days} days`;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Label on the left, editable value on the right, like the design's rows. */
function Row({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-12 items-center gap-3 px-4">
      <label htmlFor={htmlFor} className="min-w-20 shrink-0 whitespace-nowrap text-base text-muted">
        {label}
      </label>
      <div className="min-w-0 flex-1 text-right">{children}</div>
    </div>
  );
}

const rowInput =
  "w-full bg-transparent text-right text-base font-medium text-ink placeholder:font-normal placeholder:text-muted focus-visible:outline-none";

export function CaptureForm({
  values,
  onChange,
  people,
  now,
  onUseLocation,
  locating,
  locationNote,
  autoFilled,
}: {
  values: CaptureValues;
  onChange: (patch: Partial<CaptureValues>) => void;
  people: Person[];
  now: Date;
  /** Omit to hide the "use my location" button (e.g. place comes from an event). */
  onUseLocation?: () => void;
  locating?: boolean;
  /** e.g. "Location permission denied — using Student Union". */
  locationNote?: string;
  autoFilled: boolean;
}) {
  const [picker, setPicker] = useState(false);
  const [cadence, setCadence] = useState(false);
  const [customDays, setCustomDays] = useState(String(values.cadenceDays));
  const [addingInterest, setAddingInterest] = useState(false);
  const [newInterest, setNewInterest] = useState("");
  const [query, setQuery] = useState("");

  const introducer = people.find((p) => p.id === values.introducedById);
  const matches = people.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase()));

  const addInterest = () => {
    const v = newInterest.trim().toLowerCase();
    if (v && !values.interests.includes(v)) onChange({ interests: [...values.interests, v] });
    setNewInterest("");
    setAddingInterest(false);
  };

  const metLocal = new Date(values.metAt);
  const metInputValue = new Date(metLocal.getTime() - metLocal.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);

  return (
    <div className="flex flex-col gap-3">
      {autoFilled && (
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-dark/80">
          <Sparkles aria-hidden className="size-4 text-brand" />
          Filled in for you · tap to edit <MockBadge what="rule-based parsing stands in for AI" />
        </p>
      )}

      <div className="divide-y divide-line/70 rounded-card bg-card shadow-card ring-1 ring-line/60">
        <Row label="Name" htmlFor="cap-name">
          <input
            id="cap-name"
            value={values.name}
            onChange={(e) => onChange({ name: e.target.value })}
            placeholder="Required"
            required
            autoComplete="off"
            className={rowInput}
          />
        </Row>
        <Row label="Met" htmlFor="cap-met">
          <div className="relative">
            <span className="block text-base font-medium">{formatMetAt(values.metAt, now)}</span>
            <input
              id="cap-met"
              type="datetime-local"
              value={metInputValue}
              onChange={(e) => e.target.value && onChange({ metAt: new Date(e.target.value).toISOString() })}
              aria-label="When you met"
              className="absolute inset-0 cursor-pointer opacity-0"
            />
          </div>
        </Row>
        <Row label="Where" htmlFor="cap-where">
          <div className="flex items-center justify-end gap-2">
            <input
              id="cap-where"
              value={values.place.label}
              onChange={(e) => onChange({ place: { ...values.place, label: e.target.value }, placeAuto: false })}
              placeholder="Where you met"
              className={`${rowInput} min-w-0 flex-1`}
            />
            {onUseLocation && (
              <button
                type="button"
                onClick={onUseLocation}
                aria-label="Use my location"
                disabled={locating}
                className="-my-1 flex size-11 shrink-0 items-center justify-center rounded-full text-brand disabled:opacity-50"
              >
                <span className="flex size-9 items-center justify-center rounded-full bg-brand-tint">
                  <LocateFixed aria-hidden className={`size-4 ${locating ? "animate-pulse" : ""}`} />
                </span>
              </button>
            )}
          </div>
        </Row>
        <Row label="How" htmlFor="cap-how">
          <input
            id="cap-how"
            value={values.howMet}
            onChange={(e) => onChange({ howMet: e.target.value })}
            placeholder="e.g. Robotics mixer"
            className={rowInput}
          />
        </Row>
        <Row label="Introduced by">
          <button
            type="button"
            onClick={() => setPicker(true)}
            className="inline-flex min-h-11 w-full items-center justify-end gap-1 text-base font-medium"
          >
            {introducer ? introducer.name : <span className="font-normal text-muted">No one</span>}
            <ChevronRight aria-hidden className="size-4 text-muted" />
          </button>
        </Row>
      </div>
      {(locationNote || (values.placeAuto && values.place.label)) && (
        <p className="-mt-2 px-1 text-xs text-muted">
          {locationNote ?? `${values.place.label} was filled in from your location · tap Where to change.`}
        </p>
      )}

      <ul className="flex flex-wrap items-center gap-2" aria-label="Interests">
        <li className="mr-1 text-sm font-medium text-muted">Interests</li>
        {values.interests.map((i) => (
          <li key={i}>
            <span className="inline-flex min-h-11 items-center gap-1 rounded-full bg-brand-tint pl-4 pr-2 text-base font-medium text-brand-dark">
              {cap(i)}
              <button
                type="button"
                aria-label={`Remove ${i}`}
                onClick={() => onChange({ interests: values.interests.filter((x) => x !== i) })}
                className="-my-2 -mr-2 flex size-11 items-center justify-center rounded-full hover:bg-brand/15"
              >
                <X aria-hidden className="size-3.5" />
              </button>
            </span>
          </li>
        ))}
        <li>
          {addingInterest ? (
            <input
              autoFocus
              value={newInterest}
              onChange={(e) => setNewInterest(e.target.value)}
              onBlur={addInterest}
              onKeyDown={(e) => {
                if (e.key === "Enter") addInterest();
                if (e.key === "Escape") setAddingInterest(false);
              }}
              placeholder="Interest"
              aria-label="New interest"
              className="min-h-11 w-32 rounded-full border border-brand bg-card px-4 text-base"
            />
          ) : (
            <button
              type="button"
              onClick={() => setAddingInterest(true)}
              className="inline-flex min-h-11 items-center gap-1 rounded-full bg-card ring-1 ring-line text-muted shadow-card px-4 text-base font-medium text-muted hover:border-ink hover:text-ink"
            >
              <Plus aria-hidden className="size-4" />
              Add
            </button>
          )}
        </li>
      </ul>

      <button
        type="button"
        onClick={() => setCadence(true)}
        className="flex min-h-12 items-center justify-between gap-3 rounded-card bg-amber-tint px-4 text-base"
      >
        <span className="truncate text-left">Remind me</span>
        <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-bold text-amber-text">
          {cadenceText(values.cadenceDays)}
          <ChevronRight aria-hidden className="size-4" />
        </span>
      </button>

      <BottomSheet open={picker} title="Who introduced you?" onClose={() => setPicker(false)}>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search people"
          aria-label="Search people"
          autoFocus
          className={`${inputClass} mb-3`}
        />
        <ul className="max-h-72 divide-y divide-line/70 overflow-y-auto">
          <li>
            <button
              type="button"
              onClick={() => {
                onChange({ introducedById: undefined });
                setPicker(false);
              }}
              className="flex min-h-12 w-full items-center px-1 text-base text-muted"
            >
              No one
            </button>
          </li>
          {matches.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => {
                  onChange({ introducedById: p.id });
                  setPicker(false);
                }}
                className="flex min-h-12 w-full items-center gap-3 px-1 text-base font-medium"
              >
                <Avatar name={p.name} size="sm" />
                {p.name}
              </button>
            </li>
          ))}
          {matches.length === 0 && <li className="py-3 text-sm text-muted">No one matches.</li>}
        </ul>
      </BottomSheet>

      <BottomSheet open={cadence} title="Remind me every" onClose={() => setCadence(false)}>
        <ul className="flex flex-col gap-2" role="radiogroup" aria-label="Cadence">
          {CADENCES.map((o) => (
            <li key={o.days}>
              <button
                type="button"
                role="radio"
                aria-checked={values.cadenceDays === o.days}
                onClick={() => {
                  onChange({ cadenceDays: o.days });
                  setCadence(false);
                }}
                className={`flex min-h-12 w-full items-center rounded-2xl border px-4 text-base font-medium ${
                  values.cadenceDays === o.days
                    ? "border-brand bg-brand-tint text-brand-dark"
                    : "border-line bg-card"
                }`}
              >
                {o.label}
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex items-center gap-2">
          <label htmlFor="cap-custom" className="text-base text-muted">
            Custom:
          </label>
          <input
            id="cap-custom"
            type="number"
            min={1}
            max={365}
            value={customDays}
            onChange={(e) => setCustomDays(e.target.value)}
            className={`${inputClass} w-24`}
          />
          <span className="text-base text-muted">days</span>
          <button
            type="button"
            onClick={() => {
              const n = Number(customDays);
              if (n >= 1) onChange({ cadenceDays: Math.round(n) });
              setCadence(false);
            }}
            className={`${primaryButton} w-auto px-4`}
          >
            Set
          </button>
        </div>
      </BottomSheet>
    </div>
  );
}
