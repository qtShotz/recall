/**
 * Installable-app plumbing. The only place that talks to the service
 * worker API.
 */
export interface PwaService {
  /** Registers the shell-caching worker. No-op where unsupported or in dev. */
  register(): Promise<void>;
}

export class BrowserPwaService implements PwaService {
  constructor(private enabled: boolean = process.env.NODE_ENV === "production") {}

  async register() {
    if (!this.enabled || typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    try {
      await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    } catch (err) {
      // Offline support is a nicety; the app works without it.
      console.warn("Service worker registration failed", err);
    }
  }
}
