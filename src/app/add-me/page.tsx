"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight, Copy, Share2 } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "@/components/Toast";
import { relativePast } from "@/domain/dates";
import { displayLink, sharedSummary } from "@/domain/selfAdd";
import { usePeople } from "@/hooks";
import { ME, services } from "@/services";
import { MockBadge } from "@/components/MockBadge";

/** One self-added person: name · what they shared → their profile. */
function Row({ id, name, detail }: { id: string; name: string; detail: string }) {
  return (
    <li>
      <Link
        href={`/people/${id}`}
        className="flex min-h-14 items-center gap-3 rounded-card border border-line bg-card px-4 py-3 hover:border-muted"
      >
        <span className="min-w-0 flex-1 text-base">
          <span className="font-heading font-bold">{name}</span>
          <span className="text-ink"> · {detail}</span>
        </span>
        <span className="inline-flex items-center gap-0.5 font-bold text-brand">
          View
          <ChevronRight aria-hidden className="size-4" />
        </span>
      </Link>
    </li>
  );
}

export default function AddMePage() {
  const { people, now, loaded } = usePeople();
  const [link, setLink] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void services.share.createAddMeLink(ME.handle).then((l) => {
      if (!cancelled) setLink(l);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const selfAdded = useMemo(
    () =>
      people
        .filter((p) => p.source === "self-added")
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [people],
  );
  // Calendar day, not a rounded 24h window: 13 hours ago is still "today".
  const isToday = (iso: string) => new Date(iso).toDateString() === now.toDateString();
  const today = selfAdded.filter((p) => isToday(p.createdAt));
  const earlier = selfAdded.filter((p) => !isToday(p.createdAt)).slice(0, 3);

  const copy = async () => {
    if (!link) return;
    toast((await services.messaging.copy(link)) ? "Link copied" : "Couldn't copy on this device");
  };
  const share = async () => {
    if (!link) return;
    const r = await services.messaging.share({
      title: `Add yourself to ${ME.name}'s notebook`,
      text: `${ME.name} wants to remember you — add your details here:`,
      url: link,
    });
    toast(r === "shared" ? "Shared" : r === "copied" ? "No share sheet here — link copied" : "Couldn't share");
  };

  return (
    <main className="flex flex-1 flex-col gap-4 px-5 pb-8 pt-4">
      <header className="flex items-center gap-2">
        <Link href="/" aria-label="Back to People" className="-ml-2 flex size-11 items-center justify-center rounded-full hover:bg-card">
          <ChevronLeft aria-hidden className="size-7" strokeWidth={2.25} />
        </Link>
        <h1 className="text-[32px]">Add me</h1>
      </header>
      <p className="text-lg leading-snug text-muted">
        Show this code and let people add themselves. They fill in their own details, you add private notes
        afterward.
      </p>

      <section className="flex flex-col items-center gap-3 rounded-card border border-line bg-card p-5">
        {link ? (
          <QRCodeSVG
            value={link}
            size={208}
            level="M"
            fgColor="#111827"
            bgColor="#FFFFFF"
            imageSettings={{ src: "/qr-mark.svg", height: 36, width: 36, excavate: true }}
            aria-label={`QR code for ${displayLink(link)}`}
            role="img"
          />
        ) : (
          <div className="size-[208px] animate-pulse rounded-2xl bg-background" aria-busy="true" />
        )}
        <p className="font-heading text-2xl font-bold">{ME.name}</p>
        <div className="flex max-w-full items-center gap-2">
          <code className="truncate text-base text-muted">{link ? displayLink(link) : "…"}</code>
          <MockBadge what="a local link; there is no hosted page" />
          <button
            type="button"
            onClick={copy}
            disabled={!link}
            aria-label="Copy link"
            className="flex size-11 shrink-0 items-center justify-center rounded-full border border-line text-ink hover:bg-background disabled:opacity-40"
          >
            <Copy aria-hidden className="size-4" />
          </button>
        </div>
      </section>

      <section className="rounded-card border border-line bg-card p-4">
        <h2 className="mb-1 text-xs font-bold uppercase tracking-wider text-muted">They fill in</h2>
        <p className="text-lg leading-snug">
          Their name (required). Optional: interests, a short bio, and links or contact such as LinkedIn,
          TikTok, Snapchat or a phone number.
        </p>
      </section>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={share}
          disabled={!link}
          className="inline-flex min-h-14 flex-[1.2] items-center justify-center gap-2 rounded-full bg-ink text-lg font-bold text-white disabled:opacity-40"
        >
          <Share2 aria-hidden className="size-5" />
          Share link
        </button>
        <Link
          href={`/add/${ME.handle}`}
          className="inline-flex min-h-14 flex-1 items-center justify-center rounded-full border border-line bg-card text-lg font-bold"
        >
          See their view
        </Link>
      </div>

      <section className="flex flex-col gap-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-muted">Added themselves today</h2>
        {loaded && today.length === 0 ? (
          <p className="rounded-card border border-dashed border-line px-4 py-4 text-center text-sm text-muted">
            No one yet today. Try &ldquo;See their view&rdquo; to see what they get.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {today.map((p) => (
              <Row key={p.id} id={p.id} name={p.name} detail={sharedSummary(p)} />
            ))}
          </ul>
        )}
        {earlier.length > 0 && (
          <>
            <h3 className="mt-2 text-xs font-bold uppercase tracking-wider text-muted">Earlier</h3>
            <ul className="flex flex-col gap-2">
              {earlier.map((p) => (
                <Row
                  key={p.id}
                  id={p.id}
                  name={p.name}
                  detail={`${sharedSummary(p)} · ${relativePast(p.createdAt, now)}`}
                />
              ))}
            </ul>
          </>
        )}
      </section>
    </main>
  );
}
