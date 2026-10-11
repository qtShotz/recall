export interface VoiceService {
  /** False when the platform has no speech recognition; UI shows typed input. */
  readonly isSupported: boolean;
  /**
   * Streams interim and final transcripts; `final` is true once per
   * utterance. `onEnd` fires when recognition stops for any reason,
   * including on its own (silence, error), so the UI can reset.
   */
  startListening(onText: (text: string, final: boolean) => void, onEnd?: () => void): void;
  stop(): void;
}

// The Web Speech API is not in lib.dom for every TS target; declare the
// minimal surface we use.
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getRecognitionCtor(): SpeechRecognitionCtor | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

/** Uses the browser's Web Speech API when present. */
export class BrowserVoiceService implements VoiceService {
  private ctor = getRecognitionCtor();
  private active: SpeechRecognitionLike | null = null;

  get isSupported() {
    return this.ctor !== undefined;
  }

  startListening(onText: (text: string, final: boolean) => void, onEnd?: () => void) {
    if (!this.ctor) return;
    this.stop();
    const rec = new this.ctor();
    rec.lang = "en-US";
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) onText(r[0].transcript.trim(), true);
        else interim += r[0].transcript;
      }
      if (interim) onText(interim.trim(), false);
    };
    rec.onend = () => {
      if (this.active === rec) this.active = null;
      onEnd?.();
    };
    this.active = rec;
    rec.start();
  }

  stop() {
    this.active?.stop();
    this.active = null;
  }
}
