"use client";

import { Check } from "lucide-react";
import { create } from "zustand";

interface ToastState {
  message: string | null;
  show: (message: string) => void;
  clear: () => void;
}

let timer: ReturnType<typeof setTimeout> | undefined;

const useToastStore = create<ToastState>((set) => ({
  message: null,
  show: (message) => {
    clearTimeout(timer);
    set({ message });
    timer = setTimeout(() => set({ message: null }), 2600);
  },
  clear: () => {
    clearTimeout(timer);
    set({ message: null });
  },
}));

/** Call from anywhere on the client: toast("Saved Jake"). */
export const toast = (message: string) => useToastStore.getState().show(message);

/** Rendered once inside the phone frame so it never escapes it on desktop. */
export function Toasts() {
  const message = useToastStore((s) => s.message);
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none absolute inset-x-0 bottom-24 z-[1200] flex justify-center px-5"
    >
      <div className="flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-medium text-white shadow-lg">
        <Check aria-hidden className="size-4 text-[#5ED1BE]" />
        {message}
      </div>
    </div>
  );
}
