"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { Suspense, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { BottomSheet, dangerButton, inputClass, secondaryButton } from "@/components/BottomSheet";
import { MockBadge } from "@/components/MockBadge";
import { DeleteSheet } from "@/components/profile/ProfileSheets";
import { Switch } from "@/components/Switch";
import { Skeleton } from "@/components/Skeleton";
import { toast } from "@/components/Toast";
import { APP_NAME } from "@/config";
import { firstName } from "@/domain/peopleFilters";
import { DELETE_WORD, PRIVACY_PROMISES, confirmsDeleteEverything } from "@/domain/privacy";
import type { Person } from "@/domain/types";
import { useDemo, usePeople, useSettings } from "@/hooks";

/** useSearchParams() must sit inside Suspense so Next can prerender the shell. */
export default function PrivacyPage() {
  return (
    <Suspense fallback={<main className="flex-1" aria-busy="true" />}>
      <PrivacyScreen />
    </Suspense>
  );
}

type DeleteStage = null | "pick" | { person: Person } | "everything";

function PrivacyScreen() {
  const router = useRouter();
  const params = useSearchParams();
  const { settings, loaded, update } = useSettings();
  const { people, remove } = usePeople();
  const demo = useDemo();
  const [stage, setStage] = useState<DeleteStage>(null);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);

  // Where "back" goes: the profile that opened us, else People. Same-origin
  // paths only, and not a profile that was deleted from this screen.
  const from = params.get("from");
  const fromPersonId = from?.match(/^\/people\/([^/?#]+)/)?.[1];
  const fromExists = !fromPersonId || people.some((p) => p.id === fromPersonId);
  const back = from && from.startsWith("/") && !from.startsWith("//") && fromExists ? from : "/";

  if (!loaded) return <Skeleton kind="page" />;

  const setFaceLock = async (next: boolean) => {
    await update({ faceLock: next });
    toast(next ? `${APP_NAME} will ask next time it opens` : "Face lock off");
  };

  const exportData = async () => {
    setBusy(true);
    try {
      const filename = await demo.exportData();
      toast(`Downloaded ${filename}`);
    } finally {
      setBusy(false);
    }
  };

  const deletePerson = async (person: Person) => {
    await remove(person.id);
    setStage(null);
    toast(`${firstName(person.name)} deleted`);
  };

  const deleteEverything = async () => {
    if (!confirmsDeleteEverything(typed)) return;
    setBusy(true);
    try {
      await demo.deleteEverything();
      setStage(null);
      setTyped("");
      toast("Everything deleted");
      router.push("/");
    } finally {
      setBusy(false);
    }
  };

  const rowClass = "flex min-h-14 w-full items-center justify-between gap-3 px-4 text-left text-lg font-bold";

  return (
    <main className="flex flex-1 flex-col gap-4 px-5 pb-8 pt-4">
      <header className="flex items-center gap-2">
        <Link href={back} aria-label="Back" className="-ml-2 flex size-11 items-center justify-center rounded-full hover:bg-card">
          <ChevronLeft aria-hidden className="size-7" strokeWidth={2.25} />
        </Link>
        <h1 className="text-[32px]">Privacy</h1>
      </header>

      <section className="rounded-card bg-ink p-5 text-white">
        <Lock aria-hidden className="size-9 text-[#5ED1BE]" strokeWidth={1.75} />
        <h2 className="mt-4 text-[30px] leading-tight text-white">A private notebook for your social life</h2>
        <p className="mt-3 text-lg leading-snug text-[#A9B2C3]">
          No feed. No followers. No public profile. Nobody sees what you write.
        </p>
      </section>

      <ul className="divide-y divide-line rounded-card border border-line bg-card px-4">
        {PRIVACY_PROMISES.map((p) => (
          <li key={p.lead} className="flex gap-3 py-4 text-lg leading-snug">
            <Check aria-hidden className="mt-1 size-5 shrink-0 text-brand" strokeWidth={2.5} />
            <p>
              <strong className="font-bold">{p.lead}</strong> {p.rest}
            </p>
          </li>
        ))}
      </ul>

      <section className="divide-y divide-line rounded-card border border-line bg-card">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <p className="font-heading text-lg font-bold">
              Lock with Face ID <MockBadge what="Face ID; a lock screen with an Unlock button" />
            </p>
            <p className="text-base text-muted">Ask each time {APP_NAME} opens</p>
          </div>
          <Switch checked={settings.faceLock} onChange={(next) => void setFaceLock(next)} label="Lock with Face ID" />
        </div>
        <button type="button" onClick={exportData} disabled={busy} className={`${rowClass} disabled:opacity-40`}>
          <span>Export all my data</span>
          <ChevronRight aria-hidden className="size-5 text-muted" />
        </button>
        <button type="button" onClick={() => setStage("pick")} className={`${rowClass} text-[#B42318]`}>
          <span>Delete a person or everything</span>
          <ChevronRight aria-hidden className="size-5 text-muted" />
        </button>
      </section>

      <p className="mt-auto px-2 pt-6 text-center text-base leading-snug text-muted">
        If someone asks to be removed, delete them in two taps. Deleted means gone from your account, not hidden.
      </p>

      <BottomSheet open={stage === "pick"} title="Delete" onClose={() => setStage(null)}>
        {people.length > 0 ? (
          <>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">A person</h3>
            <ul className="-mx-2 mb-4 max-h-64 overflow-y-auto">
              {people.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => setStage({ person: p })}
                    className="flex min-h-12 w-full items-center gap-3 rounded-2xl px-2 text-left text-base font-medium hover:bg-background"
                  >
                    <Avatar name={p.name} size="sm" />
                    {p.name}
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="mb-4 text-base text-muted">There&apos;s no one in your notebook.</p>
        )}
        <button type="button" onClick={() => setStage("everything")} className={dangerButton}>
          Delete everything
        </button>
      </BottomSheet>

      {typeof stage === "object" && stage !== null && (
        <DeleteSheet open name={firstName(stage.person.name)} onClose={() => setStage(null)} onConfirm={() => deletePerson(stage.person)} />
      )}

      <BottomSheet
        open={stage === "everything"}
        title="Delete everything?"
        onClose={() => {
          setStage(null);
          setTyped("");
        }}
      >
        <p className="text-base text-muted">
          Every person, note, intro and reminder is removed from this account. There is no undo. Type{" "}
          <strong className="text-ink">{DELETE_WORD}</strong> to confirm.
        </p>
        <label htmlFor="delete-word" className="sr-only">
          Type {DELETE_WORD} to confirm
        </label>
        <input
          id="delete-word"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          autoFocus
          autoCapitalize="characters"
          autoComplete="off"
          placeholder={DELETE_WORD}
          className={`${inputClass} mt-3 font-mono uppercase`}
        />
        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            disabled={!confirmsDeleteEverything(typed) || busy}
            onClick={() => void deleteEverything()}
            className={dangerButton}
          >
            Delete everything
          </button>
          <button
            type="button"
            onClick={() => {
              setStage(null);
              setTyped("");
            }}
            className={secondaryButton}
          >
            Keep my data
          </button>
        </div>
      </BottomSheet>
    </main>
  );
}
