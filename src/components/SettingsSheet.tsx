"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BellRing,
  FlaskConical,
  Lock,
  LogOut,
  MailCheck,
  Play,
  RotateCcw,
  Sparkles,
  UserRoundX,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { useDemo } from "@/hooks/useDemo";
import { BottomSheet } from "./BottomSheet";
import { Switch } from "./Switch";
import { toast } from "./Toast";

const row =
  "flex min-h-12 w-full items-center gap-3 rounded-2xl px-3 text-left text-base font-medium text-ink hover:bg-background disabled:opacity-40";

/**
 * Behind the gear on People: links to the settings screens, then a discreet
 * demo section (reset, empty account, simulate, jump, MOCK badges, welcome).
 */
export function SettingsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const demo = useDemo();
  const [busy, setBusy] = useState(false);

  const run = (label: string, action: () => Promise<unknown>, after?: () => void) => async () => {
    setBusy(true);
    try {
      await action();
      toast(label);
      onClose();
      after?.();
    } finally {
      setBusy(false);
    }
  };

  const actions: { icon: LucideIcon; label: string; detail: string; onClick: () => void }[] = [
    {
      icon: RotateCcw,
      label: "Reset demo data",
      detail: "Back to Abe's six people",
      onClick: run("Demo data restored", demo.resetDemoData),
    },
    {
      icon: UserRoundX,
      label: "Load empty account",
      detail: "What a brand-new user sees",
      onClick: run("Empty account loaded", demo.loadEmptyAccount),
    },
    {
      icon: MailCheck,
      label: "Simulate intro replies",
      detail: "Everyone still pending says yes",
      onClick: async () => {
        setBusy(true);
        try {
          const n = await demo.simulateIntroReplies();
          toast(n === 0 ? "No intros waiting" : `${n} ${n === 1 ? "reply" : "replies"} came in`);
          onClose();
          if (n > 0) router.push("/network");
        } finally {
          setBusy(false);
        }
      },
    },
    {
      icon: Sparkles,
      label: 'Jump to "Heads up"',
      detail: "The pre-meeting recap",
      onClick: run("Robotics club in 10 min", demo.prepareHeadsUp, () => router.push("/recap")),
    },
    {
      icon: Play,
      label: "Replay intro and sign-in",
      detail: "What a fresh launch shows",
      onClick: () => {
        onClose();
        demo.replayLaunch();
      },
    },
  ];

  return (
    <BottomSheet open={open} title="Settings" onClose={onClose}>
      <ul className="-mx-2">
        <li>
          <Link href="/privacy" onClick={onClose} className={row}>
            <Lock aria-hidden className="size-5" />
            Privacy
          </Link>
        </li>
        <li>
          <Link href="/settings/reminders" onClick={onClose} className={row}>
            <BellRing aria-hidden className="size-5" />
            Reminders
          </Link>
        </li>
        <li>
          <button
            type="button"
            onClick={() => {
              onClose();
              void demo.signOut();
            }}
            className={row}
          >
            <LogOut aria-hidden className="size-5" />
            Sign out
          </button>
        </li>
      </ul>

      {demo.available && (
        <section className="-mx-2 mt-4 rounded-2xl bg-amber-tint/50 ring-1 ring-amber/40 p-2">
          <h3 className="flex items-center gap-2 px-3 py-2 text-xs font-bold uppercase tracking-wider text-amber-text">
            <FlaskConical aria-hidden className="size-4" />
            Demo
          </h3>
          <ul>
            {actions.map((a) => (
              <li key={a.label}>
                <button type="button" onClick={a.onClick} disabled={busy} className={row}>
                  <a.icon aria-hidden className="size-5 shrink-0" />
                  <span className="min-w-0">
                    <span className="block">{a.label}</span>
                    <span className="block text-sm font-normal text-muted">{a.detail}</span>
                  </span>
                </button>
              </li>
            ))}
            <li className="flex min-h-12 items-center justify-between gap-3 px-3">
              <span className="min-w-0">
                <span className="block text-base font-medium">Intro and sign-in on launch</span>
                <span className="block text-sm text-muted">Off skips straight to People</span>
              </span>
              <Switch checked={demo.launchFlow} onChange={(next) => void demo.setLaunchFlow(next)} label="Intro and sign-in on launch" />
            </li>
            <li className="flex min-h-12 items-center justify-between gap-3 px-3">
              <span className="min-w-0">
                <span className="block text-base font-medium">Show MOCK badges</span>
                <span className="block text-sm text-muted">Label what&apos;s simulated vs. real</span>
              </span>
              <Switch
                checked={demo.showMockBadges}
                onChange={(next) => void demo.setShowMockBadges(next)}
                label="Show MOCK badges"
              />
            </li>
          </ul>
        </section>
      )}
    </BottomSheet>
  );
}
