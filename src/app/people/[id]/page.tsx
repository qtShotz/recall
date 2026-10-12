"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ChevronLeft, MoreHorizontal } from "lucide-react";
import { Suspense, useState } from "react";
import { Avatar } from "@/components/Avatar";
import {
  AlsoConnected,
  FindThemCard,
  HowYouMetCard,
  InterestsCard,
  NextReachOutCard,
  NotesCard,
  OpenLoopsCard,
  OwnWordsCard,
} from "@/components/profile/ProfileCards";
import {
  AddNoteSheet,
  CadenceSheet,
  DeleteSheet,
  EditPersonSheet,
  LifeEventSheet,
  MoreSheet,
  OpenLoopSheet,
  type SheetKind,
} from "@/components/profile/ProfileSheets";
import { Skeleton } from "@/components/Skeleton";
import { toast } from "@/components/Toast";
import { relativePast } from "@/domain/dates";
import { useNudges, usePerson } from "@/hooks";

/** Wraps a save so it toasts once it lands. */
const saved =
  <A extends unknown[]>(message: string, fn: (...args: A) => Promise<unknown>) =>
  async (...args: A) => {
    const result = await fn(...args);
    toast(message);
    return result;
  };

/** useParams() must sit inside Suspense so Next can prerender the route shell. */
export default function PersonPage() {
  return (
    <Suspense fallback={<main className="flex-1" aria-busy="true" />}>
      <PersonScreen />
    </Suspense>
  );
}

function PersonScreen() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const p = usePerson(id);
  const { nudges } = useNudges(id);
  const [sheet, setSheet] = useState<SheetKind>(null);
  const close = () => setSheet(null);

  if (!p.loaded) return <Skeleton kind="profile" />;

  if (!p.person) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
        <h1 className="text-2xl">Person not found</h1>
        <p className="text-sm text-muted">They may have been deleted.</p>
        <Link href="/" className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-sm font-medium text-white">
          Back to People
        </Link>
      </main>
    );
  }

  const person = p.person;
  const selfAdded = person.source === "self-added";
  const metLine = `${selfAdded ? "Added themselves" : "Met"} ${relativePast(person.metAt, p.now)} · ${person.place.label}`;
  const firstName = person.name.split(" ")[0];

  return (
    <main className="flex flex-1 flex-col gap-3 px-5 pb-6 pt-3">
      <Link
        href="/"
        aria-label="Back to People"
        className="-mb-2 -ml-2 flex size-11 items-center justify-center rounded-full text-ink hover:bg-card"
      >
        <ChevronLeft aria-hidden className="size-7" strokeWidth={2.25} />
      </Link>

      <header className="flex flex-col items-center gap-2 text-center">
        <Avatar name={person.name} size="xl" />
        <div>
          <h1 className="text-[28px] leading-tight">{person.name}</h1>
          {selfAdded ? (
            <p className="mt-2 inline-block rounded-full bg-brand-tint px-3 py-1 text-sm font-bold text-brand-dark">
              {metLine}
            </p>
          ) : (
            <p className="mt-0.5 text-base text-muted">{metLine}</p>
          )}
        </div>
      </header>

      <div className="flex gap-2">
        <Link
          href={`/people/${person.id}/nudge`}
          className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full bg-ink px-5 text-base font-medium text-white"
        >
          Reach out
        </Link>
        <button
          type="button"
          onClick={() => setSheet("note")}
          className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full bg-card ring-1 ring-line/70 shadow-card px-5 text-base font-medium text-ink"
        >
          Add note
        </button>
        <button
          type="button"
          aria-label="More actions"
          onClick={() => setSheet("more")}
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-card ring-1 ring-line/70 shadow-card text-ink"
        >
          <MoreHorizontal aria-hidden className="size-5" />
        </button>
      </div>

      <NextReachOutCard person={person} opener={nudges[0]?.text} now={p.now} />
      <OpenLoopsCard loops={person.openLoops ?? []} onClose={(id) => void p.closeOpenLoop(id).then(() => toast("Loop closed"))} />
      {selfAdded && person.bio && <OwnWordsCard bio={person.bio} />}
      {selfAdded && person.links && <FindThemCard name={person.name} links={person.links} />}
      <HowYouMetCard person={person} introducedBy={p.introducedBy} />
      <InterestsCard person={person} shared={p.shared} />
      <NotesCard notes={person.notes} />
      <AlsoConnected connections={p.connected} />

      <AddNoteSheet open={sheet === "note"} onClose={close} onSave={saved("Note saved", p.addNote)} />
      <MoreSheet
        open={sheet === "more"}
        onClose={close}
        onPick={setSheet}
        privacyHref={`/privacy?from=${encodeURIComponent(`/people/${person.id}`)}`}
      />
      {sheet === "edit" && (
        <EditPersonSheet open person={person} onClose={close} onSave={saved("Saved", p.update)} />
      )}
      {sheet === "cadence" && (
        <CadenceSheet open current={person.cadenceDays} onClose={close} onSave={saved("Cadence updated", p.setCadence)} />
      )}
      {sheet === "event" && <LifeEventSheet open onClose={close} onSave={saved("Life event added", p.addLifeEvent)} />}
      <OpenLoopSheet open={sheet === "loop"} onClose={close} onSave={saved("Open loop added", p.addOpenLoop)} />
      <DeleteSheet
        open={sheet === "delete"}
        name={firstName}
        onClose={close}
        onConfirm={async () => {
          await p.remove();
          toast(`${firstName} deleted`);
          router.push("/");
        }}
      />
    </main>
  );
}
