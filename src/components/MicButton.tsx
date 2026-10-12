"use client";

import { Mic, Square } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { services } from "@/services";

/**
 * Push-to-talk on touch (hold), toggle on mouse (click). Streams interim
 * text and fires onFinal for each completed utterance. Renders nothing when
 * speech isn't supported; parents show a textarea instead.
 */
export function MicButton({
  onInterim,
  onFinal,
  onListeningChange,
  size = "lg",
  label = "Hold to record · or type",
}: {
  onInterim?: (text: string) => void;
  onFinal: (text: string) => void;
  onListeningChange?: (listening: boolean) => void;
  size?: "md" | "lg" | "xl";
  label?: string;
}) {
  const [listening, setListening] = useState(false);
  const holding = useRef(false);

  const setState = (on: boolean) => {
    setListening(on);
    onListeningChange?.(on);
  };

  const start = () => {
    if (listening) return;
    setState(true);
    services.voice.startListening(
      (text, final) => {
        if (final) onFinal(text);
        else onInterim?.(text);
      },
      // Recognition can end on its own (silence, error); mirror that in the UI.
      () => {
        holding.current = false;
        setState(false);
      },
    );
  };

  const stop = () => {
    if (!listening) return;
    services.voice.stop();
    setState(false);
  };

  useEffect(() => () => services.voice.stop(), []);

  if (!services.voice.isSupported) return null;

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === "touch" || e.pointerType === "pen") {
      holding.current = true;
      start();
    } else if (listening) {
      stop();
    } else {
      start();
    }
  };
  const up = () => {
    if (holding.current) {
      holding.current = false;
      stop();
    }
  };

  const dim = size === "xl" ? "size-[184px]" : size === "lg" ? "size-[144px]" : "size-[96px]";
  const inner = size === "xl" ? "size-[160px]" : size === "lg" ? "size-[124px]" : "size-[80px]";
  const icon = size === "md" ? "size-10" : "size-12";

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={`flex items-center justify-center rounded-full ${dim} ${listening ? "bg-amber-tint" : "bg-brand-tint"}`}
      >
        <button
          type="button"
          aria-pressed={listening}
          aria-label={listening ? "Stop recording" : "Start recording"}
          onPointerDown={down}
          onPointerUp={up}
          onPointerCancel={up}
          onPointerLeave={up}
          onContextMenu={(e) => e.preventDefault()}
          className={`flex items-center justify-center rounded-full text-white shadow-[0_10px_30px_-10px_rgba(11,122,107,0.7)] transition-transform active:scale-95 ${inner} ${
            listening ? "bg-amber-text" : "bg-brand hover:bg-brand-dark"
          }`}
        >
          {listening ? (
            <Square aria-hidden className="size-10 fill-current" />
          ) : (
            <Mic aria-hidden className={icon} strokeWidth={1.75} />
          )}
        </button>
      </div>
      <p className={`text-base font-medium ${listening ? "text-amber-text" : "text-brand"}`}>
        {listening ? "Listening… release or tap to stop" : label}
      </p>
    </div>
  );
}
