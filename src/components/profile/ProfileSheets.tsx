"use client";

import Link from "next/link";
import { CalendarPlus, Check, CircleDashed, Lock, Pencil, RefreshCw, Trash2 } from "lucide-react";
import { useState } from "react";
import { addDays, formatLongDate } from "@/domain/dates";
import { CADENCE_OPTIONS } from "@/domain/profile";
import type { Patch, Person } from "@/domain/types";
import { BottomSheet, inputClass, primaryButton, secondaryButton } from "../BottomSheet";

export type SheetKind = "note" | "more" | "edit" | "cadence" | "event" | "loop" | "delete" | null;

const field = "mb-1 block text-sm font-medium text-muted";

export function AddNoteSheet({
  open,
  onClose,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (text: string) => Promise<unknown>;
}) {
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const submit = async () => {
    setSaving(true);
    await onSave(text);
    setSaving(false);
    setText("");
    onClose();
  };
  return (
    <BottomSheet open={open} title="Add a private note" onClose={onClose}>
      <label className={field} htmlFor="note-text">
        Only you can see this
      </label>
      <textarea
        id="note-text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={4}
        autoFocus
        placeholder="Something to remember next time…"
        className={inputClass}
      />
      <button
        type="button"
        onClick={submit}
        disabled={!text.trim() || saving}
        className={`${primaryButton} mt-4`}
      >
        Save note
      </button>
    </BottomSheet>
  );
}

/** "You said you'd send him the robotics club link." */
export function OpenLoopSheet({
  open,
  onClose,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (text: string) => Promise<unknown>;
}) {
  const [text, setText] = useState("");
  const submit = async () => {
    await onSave(text);
    setText("");
    onClose();
  };
  return (
    <BottomSheet open={open} title="Add an open loop" onClose={onClose}>
      <label className={field} htmlFor="loop-text">
        Something you promised or meant to follow up on
      </label>
      <input
        id="loop-text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        autoFocus
        placeholder='e.g. "Send him the robotics club link"'
        className={inputClass}
      />
      <button type="button" onClick={submit} disabled={!text.trim()} className={`${primaryButton} mt-4`}>
        Add open loop
      </button>
    </BottomSheet>
  );
}

const moreRow = "flex min-h-12 w-full items-center gap-3 rounded-2xl px-3 text-base font-medium hover:bg-background";

export function MoreSheet({
  open,
  onClose,
  onPick,
  privacyHref,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (kind: Exclude<SheetKind, null | "note" | "more">) => void;
  /** The Privacy screen, with a way back to this profile. */
  privacyHref: string;
}) {
  const items = [
    { kind: "edit" as const, icon: Pencil, label: "Edit person" },
    { kind: "cadence" as const, icon: RefreshCw, label: "Set reminder cadence" },
    { kind: "event" as const, icon: CalendarPlus, label: "Add a life event" },
    { kind: "loop" as const, icon: CircleDashed, label: "Add an open loop" },
  ];
  return (
    <BottomSheet open={open} title="More" onClose={onClose}>
      <ul className="-mx-2">
        {items.map(({ kind, icon: Icon, label }) => (
          <li key={kind}>
            <button type="button" onClick={() => onPick(kind)} className={`${moreRow} text-ink`}>
              <Icon aria-hidden className="size-5" />
              {label}
            </button>
          </li>
        ))}
        <li>
          <Link href={privacyHref} onClick={onClose} className={`${moreRow} text-ink`}>
            <Lock aria-hidden className="size-5" />
            Privacy
          </Link>
        </li>
        <li>
          <button type="button" onClick={() => onPick("delete")} className={`${moreRow} text-[#B42318]`}>
            <Trash2 aria-hidden className="size-5" />
            Delete person
          </button>
        </li>
      </ul>
    </BottomSheet>
  );
}

export function EditPersonSheet({
  open,
  person,
  onClose,
  onSave,
}: {
  open: boolean;
  person: Person;
  onClose: () => void;
  onSave: (patch: Patch<Person>) => Promise<unknown>;
}) {
  const [name, setName] = useState(person.name);
  const [place, setPlace] = useState(person.place.label);
  const [howMet, setHowMet] = useState(person.howMet);
  const [interests, setInterests] = useState(person.interests.join(", "));
  const submit = async () => {
    await onSave({
      name: name.trim(),
      place: { ...person.place, label: place.trim() },
      howMet: howMet.trim(),
      interests: interests
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean),
    });
    onClose();
  };
  return (
    <BottomSheet open={open} title="Edit person" onClose={onClose}>
      <div className="flex flex-col gap-3">
        <div>
          <label className={field} htmlFor="edit-name">Name</label>
          <input id="edit-name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className={field} htmlFor="edit-place">Where you met</label>
          <input id="edit-place" value={place} onChange={(e) => setPlace(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className={field} htmlFor="edit-how">How you met</label>
          <input id="edit-how" value={howMet} onChange={(e) => setHowMet(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className={field} htmlFor="edit-interests">Interests (comma separated)</label>
          <input id="edit-interests" value={interests} onChange={(e) => setInterests(e.target.value)} className={inputClass} />
        </div>
      </div>
      <button type="button" onClick={submit} disabled={!name.trim()} className={`${primaryButton} mt-4`}>
        Save changes
      </button>
    </BottomSheet>
  );
}

export function CadenceSheet({
  open,
  current,
  onClose,
  onSave,
}: {
  open: boolean;
  current: number;
  onClose: () => void;
  onSave: (days: number) => Promise<unknown>;
}) {
  const [days, setDays] = useState(current);
  const submit = async () => {
    await onSave(days);
    onClose();
  };
  return (
    <BottomSheet open={open} title="Reminder cadence" onClose={onClose}>
      <ul className="flex flex-col gap-2" role="radiogroup" aria-label="Cadence">
        {CADENCE_OPTIONS.map((o) => (
          <li key={o.days}>
            <button
              type="button"
              role="radio"
              aria-checked={days === o.days}
              onClick={() => setDays(o.days)}
              className={`flex min-h-12 w-full items-center justify-between rounded-2xl border px-4 text-base font-medium ${
                days === o.days ? "border-brand bg-brand-tint text-brand-dark" : "border-line bg-card"
              }`}
            >
              {o.label}
              {days === o.days && <Check aria-hidden className="size-5" />}
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-muted">
        Next reach-out moves to {formatLongDate(addDays(new Date(), days).toISOString())}.
      </p>
      <button type="button" onClick={submit} className={`${primaryButton} mt-4`}>
        Save cadence
      </button>
    </BottomSheet>
  );
}

export function LifeEventSheet({
  open,
  onClose,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (text: string, date: string) => Promise<unknown>;
}) {
  const [text, setText] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const submit = async () => {
    await onSave(text, new Date(`${date}T10:00:00`).toISOString());
    setText("");
    onClose();
  };
  return (
    <BottomSheet open={open} title="Add a life event" onClose={onClose}>
      <div className="flex flex-col gap-3">
        <div>
          <label className={field} htmlFor="event-text">What&apos;s happening</label>
          <input
            id="event-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            autoFocus
            placeholder='e.g. "Interview on Thursday"'
            className={inputClass}
          />
        </div>
        <div>
          <label className={field} htmlFor="event-date">When</label>
          <input id="event-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} />
        </div>
      </div>
      <button type="button" onClick={submit} disabled={!text.trim() || !date} className={`${primaryButton} mt-4`}>
        Add event
      </button>
    </BottomSheet>
  );
}

export function DeleteSheet({
  open,
  name,
  onClose,
  onConfirm,
}: {
  open: boolean;
  name: string;
  onClose: () => void;
  onConfirm: () => Promise<unknown>;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <BottomSheet open={open} title={`Delete ${name}?`} onClose={onClose}>
      <p className="text-base text-muted">
        This removes them, your private notes and any intros. There is no undo.
      </p>
      <div className="mt-4 flex flex-col gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await onConfirm();
          }}
          className={`${primaryButton} bg-[#B42318]`}
        >
          Delete person
        </button>
        <button type="button" onClick={onClose} className={secondaryButton}>
          Keep
        </button>
      </div>
    </BottomSheet>
  );
}
