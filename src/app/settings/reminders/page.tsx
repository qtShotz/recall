"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { BottomSheet, inputClass, primaryButton } from "@/components/BottomSheet";
import { Switch } from "@/components/Switch";
import { Skeleton } from "@/components/Skeleton";
import { toast } from "@/components/Toast";
import { cadenceLabel } from "@/domain/dates";
import { previewNudge } from "@/domain/nudges";
import { CADENCE_OPTIONS, cadenceOption } from "@/domain/profile";
import type { Closeness, Settings } from "@/domain/types";
import { usePeople, useSettings } from "@/hooks";

/** Segmented control: three presets from the shared list plus Custom. */
const DEFAULT_CHOICES: { days: number | "custom"; label: string }[] = [
  ...CADENCE_OPTIONS.filter((o) => [7, 14, 30].includes(o.days)).map((o) => ({
    days: o.days,
    label: o.short,
  })),
  { days: "custom", label: "Custom" },
];

const CLOSENESS: { key: Closeness; label: string }[] = [
  { key: "close", label: "Close friends" },
  { key: "friend", label: "Friends" },
  { key: "new", label: "Just met" },
];

export default function ReminderSettingsPage() {
  const { settings, loaded, update, updateAndReschedule } = useSettings();
  const { people, due } = usePeople();
  const [closenessSheet, setClosenessSheet] = useState<Closeness | null>(null);
  const [customOpen, setCustomOpen] = useState(false);
  const [customDays, setCustomDays] = useState("");
  const openCustom = () => {
    // Read the stored value at open time, not at first render (before load).
    setCustomDays(String(settings.defaultCadenceDays));
    setCustomOpen(true);
  };

  if (!loaded) return <Skeleton kind="page" />;

  const isPreset = DEFAULT_CHOICES.some((c) => c.days === settings.defaultCadenceDays);
  const sample = due[0] ?? people[0];

  const setDefault = async (days: number) => {
    await update({ defaultCadenceDays: days });
    toast(`New people: ${cadenceLabel(days)}`);
  };

  const setCloseness = async (key: Closeness, days: number) => {
    const changed = await updateAndReschedule({
      cadenceByCloseness: { ...settings.cadenceByCloseness, [key]: days },
    });
    setClosenessSheet(null);
    toast(changed ? `Rescheduled ${changed} ${changed === 1 ? "person" : "people"}` : "Saved");
  };

  const toggle = (key: keyof Pick<Settings, "aiIdeasEnabled" | "weeklyDigest" | "quietHoursEnabled">) =>
    (next: boolean) => void update({ [key]: next });

  return (
    <main className="flex flex-1 flex-col gap-3 px-5 pb-6 pt-3">
      <header className="flex items-center gap-2">
        <Link href="/notifications" aria-label="Back" className="-ml-2 flex size-11 items-center justify-center rounded-full hover:bg-card">
          <ChevronLeft aria-hidden className="size-7" strokeWidth={2.25} />
        </Link>
        <h1 className="text-[28px]">Reminders</h1>
      </header>
      <p className="text-sm text-muted">
        How often should Recall nudge you to reach out? Set a default, then change it for anyone.
      </p>

      <section className="rounded-card bg-card shadow-card ring-1 ring-line/60 px-4 py-3">
        <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-brand-dark/80">Default for new people</h2>
        <div role="radiogroup" aria-label="Default cadence" className="flex rounded-2xl bg-[#E8EBF1] p-1">
          {DEFAULT_CHOICES.map((c) => {
            const active = c.days === "custom" ? !isPreset : settings.defaultCadenceDays === c.days;
            return (
              <button
                key={String(c.days)}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => (c.days === "custom" ? openCustom() : void setDefault(c.days))}
                className={`min-h-11 flex-1 rounded-xl text-sm font-medium transition-colors ${
                  active ? "bg-card font-bold text-ink shadow-sm" : "text-muted"
                }`}
              >
                {c.days === "custom" && !isPreset ? `${settings.defaultCadenceDays}d` : c.label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-card bg-card shadow-card ring-1 ring-line/60">
        <h2 className="px-4 pt-3 text-xs font-bold uppercase tracking-wider text-brand-dark/80">By closeness</h2>
        <ul className="divide-y divide-line/70">
          {CLOSENESS.map((c) => (
            <li key={c.key}>
              <button
                type="button"
                onClick={() => setClosenessSheet(c.key)}
                className="flex min-h-12 w-full items-center justify-between px-4 text-base"
              >
                <span>{c.label}</span>
                <span className="inline-flex items-center gap-1 font-bold">
                  {cadenceOption(settings.cadenceByCloseness[c.key])?.short ??
                    cadenceLabel(settings.cadenceByCloseness[c.key])}
                  <ChevronRight aria-hidden className="size-4" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="divide-y divide-line/70 rounded-card bg-card shadow-card ring-1 ring-line/60">
        <ToggleRow
          title="Ideas from their interests"
          detail="Boba, concerts, club events, shared hobbies"
          checked={settings.aiIdeasEnabled}
          onChange={toggle("aiIdeasEnabled")}
        />
        <ToggleRow
          title="Weekly digest"
          detail="Sunday 6 PM, everyone due this week"
          checked={settings.weeklyDigest}
          onChange={toggle("weeklyDigest")}
        />
        <ToggleRow
          title="Quiet hours"
          detail={`No nudges ${fmtHour(settings.quietHours.start)} to ${fmtHour(settings.quietHours.end)}`}
          checked={settings.quietHoursEnabled}
          onChange={toggle("quietHoursEnabled")}
        />
      </section>

      <section className="rounded-card bg-amber-tint px-4 py-3" aria-live="polite">
        <h2 className="mb-1 text-xs font-bold uppercase tracking-wider text-amber-text">Preview</h2>
        <p className="text-sm leading-snug">
          <strong>Recall:</strong> {previewNudge(sample, settings).replace(/^Recall: /, "")}
        </p>
      </section>

      <BottomSheet
        open={closenessSheet !== null}
        title={CLOSENESS.find((c) => c.key === closenessSheet)?.label ?? ""}
        onClose={() => setClosenessSheet(null)}
      >
        <ul className="flex flex-col gap-2" role="radiogroup" aria-label="Cadence">
          {CADENCE_OPTIONS.map((o) => {
            const active = closenessSheet !== null && settings.cadenceByCloseness[closenessSheet] === o.days;
            return (
              <li key={o.days}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => closenessSheet && void setCloseness(closenessSheet, o.days)}
                  className={`flex min-h-12 w-full items-center rounded-2xl border px-4 text-base font-medium ${
                    active ? "border-brand bg-brand-tint text-brand-dark" : "border-line bg-card"
                  }`}
                >
                  {o.label}
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-sm text-muted">
          Everyone marked {CLOSENESS.find((c) => c.key === closenessSheet)?.label.toLowerCase()} moves to the new
          schedule, keeping the time since you last reached out.
        </p>
      </BottomSheet>

      <BottomSheet open={customOpen} title="Custom default" onClose={() => setCustomOpen(false)}>
        <div className="flex items-center gap-2">
          <label htmlFor="custom-days" className="text-base text-muted">
            Every
          </label>
          <input
            id="custom-days"
            type="number"
            min={1}
            max={365}
            value={customDays}
            onChange={(e) => setCustomDays(e.target.value)}
            className={`${inputClass} w-24`}
          />
          <span className="text-base text-muted">days</span>
        </div>
        <button
          type="button"
          onClick={async () => {
            const n = Math.round(Number(customDays));
            if (n >= 1) await setDefault(n);
            setCustomOpen(false);
          }}
          className={`${primaryButton} mt-4`}
        >
          Set default
        </button>
      </BottomSheet>
    </main>
  );
}

function ToggleRow({
  title,
  detail,
  checked,
  onChange,
}: {
  title: string;
  detail: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-2">
      <div className="min-w-0">
        <p className="font-heading text-base font-bold">{title}</p>
        <p className="text-sm text-muted">{detail}</p>
      </div>
      <Switch checked={checked} onChange={onChange} label={title} />
    </div>
  );
}

function fmtHour(hhmm: string) {
  const [h] = hhmm.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  return `${h % 12 === 0 ? 12 : h % 12} ${ampm}`;
}
