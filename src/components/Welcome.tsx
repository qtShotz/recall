"use client";

import { BellRing, Lock, Mic, NotebookPen } from "lucide-react";
import { useState, type ComponentType, type SVGProps } from "react";
import { APP_NAME } from "@/config";
import { WELCOME_CARDS } from "@/domain/demo";
import { useDemo } from "@/hooks/useDemo";

const ICONS: Record<(typeof WELCOME_CARDS)[number]["key"], ComponentType<SVGProps<SVGSVGElement>>> = {
  what: NotebookPen,
  capture: Mic,
  reminders: BellRing,
  privacy: Lock,
};

/** Four cards on first open; replayable from the demo menu. */
export function Welcome() {
  const { welcomeOpen, finishWelcome } = useDemo();
  const [index, setIndex] = useState(0);
  if (!welcomeOpen) return null;

  const card = WELCOME_CARDS[Math.min(index, WELCOME_CARDS.length - 1)];
  const last = index >= WELCOME_CARDS.length - 1;
  const Icon = ICONS[card.key];
  const done = () => {
    setIndex(0);
    void finishWelcome();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-title"
      className="absolute inset-0 z-[1250] flex flex-col bg-background px-5 pb-8 pt-5"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-brand">Welcome to {APP_NAME}</span>
        <button
          type="button"
          onClick={done}
          className="inline-flex min-h-11 items-center rounded-full px-3 text-base font-medium text-muted hover:text-ink"
        >
          Skip
        </button>
      </div>

      <section
        key={card.key}
        className="mt-6 flex flex-1 flex-col justify-center gap-5 rounded-card bg-card shadow-card ring-1 ring-line/60 p-6 text-center"
        aria-live="polite"
      >
        <span className="mx-auto flex size-20 items-center justify-center rounded-3xl bg-brand-tint text-brand">
          <Icon aria-hidden className="size-10" />
        </span>
        <h1 id="welcome-title" className="text-[30px] leading-tight">
          {card.title}
        </h1>
        <p className="text-lg leading-snug text-muted">{card.body}</p>
      </section>

      <div className="mt-6 flex items-center gap-3">
        <ol className="flex flex-1 items-center gap-2" aria-label={`Card ${index + 1} of ${WELCOME_CARDS.length}`}>
          {WELCOME_CARDS.map((c, i) => (
            <li key={c.key}>
              <button
                type="button"
                aria-label={`Go to card ${i + 1}`}
                aria-current={i === index ? "step" : undefined}
                onClick={() => setIndex(i)}
                className="flex size-11 items-center justify-center"
              >
                <span
                  aria-hidden
                  className={`block h-2 rounded-full transition-all ${i === index ? "w-6 bg-brand" : "w-2 bg-line"}`}
                />
              </button>
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={() => (last ? done() : setIndex(index + 1))}
          className="inline-flex min-h-13 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-ink px-8 text-base font-bold text-white"
        >
          {last ? "Get started" : "Next"}
        </button>
      </div>
    </div>
  );
}
