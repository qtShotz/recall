"use client";

import Link from "next/link";
import { Bell, CalendarClock, ChevronLeft, ChevronRight, MessageCircle, Settings } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import type { NotificationKind } from "@/domain/nudges";
import { useNotifications, usePeople } from "@/hooks";

const ICON: Record<NotificationKind, typeof Bell> = {
  due: MessageCircle,
  event: CalendarClock,
  "follow-up": MessageCircle,
  reminder: Bell,
};

export default function NotificationsPage() {
  const { items } = useNotifications();
  const { people, loaded } = usePeople();
  const nameOf = (id?: string) => people.find((p) => p.id === id)?.name;

  return (
    <main className="flex flex-1 flex-col gap-3 px-5 pb-6 pt-3">
      <header className="flex items-center justify-between">
        <Link href="/" aria-label="Back to People" className="-ml-2 flex size-11 items-center justify-center rounded-full hover:bg-card">
          <ChevronLeft aria-hidden className="size-7" strokeWidth={2.25} />
        </Link>
        <h1 className="text-[28px]">Notifications</h1>
        <Link
          href="/settings/reminders"
          aria-label="Reminder settings"
          className="-mr-2 flex size-11 items-center justify-center rounded-full text-ink hover:bg-card"
        >
          <Settings aria-hidden className="size-6" />
        </Link>
      </header>

      {loaded && items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
          <Bell aria-hidden className="size-8 text-muted" />
          <p className="font-heading text-lg font-bold">All caught up</p>
          <p className="text-sm text-muted">Nobody is due and nothing is coming up.</p>
        </div>
      ) : (
        <ul className="divide-y divide-line/70 rounded-card bg-card shadow-card ring-1 ring-line/60">
          {items.map((item) => {
            const Icon = ICON[item.kind];
            const name = nameOf(item.personId);
            return (
              <li key={item.id}>
                <Link href={item.href} className="flex min-h-14 items-center gap-3 px-4 py-3 hover:bg-background/60">
                  {name ? (
                    <Avatar name={name} size="md" />
                  ) : (
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand">
                      <Icon aria-hidden className="size-5" />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-heading text-base font-bold">{item.title}</span>
                    <span className={`block truncate text-sm ${item.kind === "due" ? "text-amber-text" : "text-muted"}`}>
                      {item.subtitle}
                    </span>
                  </span>
                  <ChevronRight aria-hidden className="size-5 shrink-0 text-muted" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
