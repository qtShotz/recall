/**
 * Hands a drafted message to the device. The only place that touches
 * `sms:` URLs or the clipboard.
 */
export interface MessagingService {
  /** Opens the Messages app with the text prefilled. */
  openSms(phone: string, body: string): void;
  /** Copies text; resolves false when the clipboard is unavailable. */
  copy(text: string): Promise<boolean>;
  /** Native share sheet when the platform has one, otherwise copies the URL. */
  share(data: { title: string; text: string; url: string }): Promise<"shared" | "copied" | "failed">;
}

export class BrowserMessagingService implements MessagingService {
  openSms(phone: string, body: string) {
    const digits = phone.replace(/[^\d+]/g, "");
    // "?&body=" is the form both iOS and Android accept.
    window.location.href = `sms:${digits}?&body=${encodeURIComponent(body)}`;
  }

  async copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  }

  async share(data: { title: string; text: string; url: string }) {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share(data);
        return "shared" as const;
      } catch {
        // User dismissed the sheet, or the platform refused: fall back to copying.
      }
    }
    return (await this.copy(data.url)) ? ("copied" as const) : ("failed" as const);
  }
}
