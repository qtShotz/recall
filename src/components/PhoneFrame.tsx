import type { ReactNode } from "react";
import { PHONE_HEIGHT, PHONE_WIDTH } from "@/config";

/**
 * On narrow screens the app fills the viewport. From the `md` breakpoint up
 * it is centered inside a phone-shaped frame on a neutral backdrop so the
 * mobile-first layout reads correctly in a desktop browser during demos.
 */
export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-full md:flex md:min-h-screen md:items-center md:justify-center md:bg-desk md:py-8">
      <div
        className="relative flex min-h-screen w-full flex-col overflow-hidden bg-background md:min-h-0 md:rounded-[44px] md:border md:border-line md:shadow-[0_30px_80px_-20px_rgba(17,24,39,0.35)]"
        style={{ maxWidth: PHONE_WIDTH }}
        data-phone-frame
      >
        <div
          className="flex w-full flex-col overflow-y-auto"
          style={{ height: `min(100dvh, ${PHONE_HEIGHT}px)` }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
