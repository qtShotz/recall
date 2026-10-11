import { Sparkles } from "lucide-react";
import { APP_NAME, APP_TAGLINE } from "@/config";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col justify-center gap-6 px-5 py-10">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-brand-tint text-brand-dark">
        <Sparkles aria-hidden className="size-7" />
      </div>
      <div className="space-y-2">
        <h1 className="text-4xl">{APP_NAME}</h1>
        <p className="text-base text-muted">{APP_TAGLINE}</p>
      </div>
      <section className="rounded-card border border-line bg-card p-5">
        <h2 className="text-lg">Scaffold ready</h2>
        <p className="mt-1 text-sm text-muted">
          Screens, demo data and services arrive in the next prompts.
        </p>
        <button
          type="button"
          className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-ink px-5 text-sm font-medium text-white"
        >
          Primary button
        </button>
      </section>
    </main>
  );
}
