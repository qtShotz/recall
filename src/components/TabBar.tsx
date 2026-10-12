"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, MapPin, Plus, Share2, User } from "lucide-react";
import type { ComponentType, CSSProperties, SVGProps } from "react";
import { isFullScreenRoute } from "@/config";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

const TABS: { href: string; label: string; icon: Icon }[] = [
  { href: "/", label: "People", icon: User },
  { href: "/map", label: "Map", icon: MapPin },
  { href: "/timeline", label: "Timeline", icon: Clock },
  { href: "/network", label: "Network", icon: Share2 },
];

function TabLink({ href, label, icon: Icon, active }: (typeof TABS)[number] & { active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl text-xs ${
        active ? "font-bold text-brand-dark" : "font-medium text-muted hover:text-ink"
      }`}
    >
      <span
        className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
          active ? "bg-brand-tint" : ""
        }`}
      >
        <Icon aria-hidden className="size-6" strokeWidth={active ? 2.25 : 1.75} />
      </span>
      {label}
    </Link>
  );
}

/** Hidden on full-screen flows (capture, nudge, …); see FULL_SCREEN_ROUTES. */
export function TabBar() {
  const pathname = usePathname();
  if (isFullScreenRoute(pathname)) return null;

  // People owns the home route and everything that hangs off it.
  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/" || /^\/(people|notifications|settings)(\/|$)/.test(pathname)
      : pathname.startsWith(href);
  const [people, map, timeline, network] = TABS;

  return (
    <nav
      aria-label="Main"
      style={{ "--i": 8 } as CSSProperties}
      className="reveal sticky bottom-0 z-10 flex items-end border-t border-line/70 bg-card/92 px-2 pb-[max(env(safe-area-inset-bottom),12px)] pt-2 shadow-float backdrop-blur-md"
    >
      <TabLink {...people} active={isActive(people.href)} />
      <TabLink {...map} active={isActive(map.href)} />
      <Link
        href="/capture"
        aria-label="Capture someone you just met"
        className="reveal-spring -mt-8 mx-1 flex size-[60px] shrink-0 items-center justify-center rounded-full bg-brand text-white shadow-[0_10px_24px_-6px_rgba(11,122,107,0.7)] ring-4 ring-brand-tint hover:bg-brand-dark"
      >
        <Plus aria-hidden className="size-7" strokeWidth={2.5} />
      </Link>
      <TabLink {...timeline} active={isActive(timeline.href)} />
      <TabLink {...network} active={isActive(network.href)} />
    </nav>
  );
}
