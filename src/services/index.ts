/**
 * Composition root. The ONLY place that decides which implementation backs
 * each service. Screens and hooks import from "@/services" and nothing else.
 *
 * Selected by NEXT_PUBLIC_DATA_MODE (see .env.example):
 *
 *   "local"    — default. localStorage repositories + mock AI/notifications.
 *
 * To add a real backend later, register it here and nowhere else:
 *
 *   case "supabase":
 *     store         = new SupabaseStore(createClient(url, anonKey))   // src/services/supabase/
 *     ai            = new ClaudeAiService(apiKey)                     // src/services/claude/
 *     notifications = new PushNotificationService(store.people)
 *     share         = new HostedShareService(store.people)
 *     backup        = new BrowserBackupService({ me, ...store })        // repository-agnostic
 *     auth          = new SupabaseAuthService(client)                  // src/services/supabase/
 *     ...
 *
 * Each implementation must satisfy the interfaces in repositories.ts,
 * location.ts, voice.ts, ai.ts, notifications.ts, share.ts and backup.ts.
 */

import { MockAiService, type AiService } from "./ai";
import { MockAuthService, type AuthService } from "./auth";
import { BrowserBackupService, type BackupService } from "./backup";
import { LocalStore } from "./local/repositories";
import { BrowserLocationService, type LocationService } from "./location";
import { BrowserMessagingService, type MessagingService } from "./messaging";
import { InAppNotificationService, type NotificationService } from "./notifications";
import { BrowserPwaService, type PwaService } from "./pwa";
import type {
  ChangeSource,
  GatheringRepository,
  IntroRepository,
  MixerRepository,
  PeopleRepository,
  ReminderRepository,
  Seedable,
  SettingsRepository,
} from "./repositories";
import { ME } from "./seed";
import { LocalShareService, type ShareService } from "./share";
import { BrowserVoiceService, type VoiceService } from "./voice";

export type DataMode = "local"; // | "supabase"

export interface Services {
  mode: DataMode;
  people: PeopleRepository;
  intros: IntroRepository;
  gatherings: GatheringRepository;
  settings: SettingsRepository;
  mixer: MixerRepository;
  reminders: ReminderRepository;
  /** Fires after any repository write. */
  changes: ChangeSource;
  /** Demo-data controls (seed/reset); undefined for backends that don't support it. */
  demo?: Seedable;
  location: LocationService;
  voice: VoiceService;
  ai: AiService;
  notifications: NotificationService;
  share: ShareService;
  messaging: MessagingService;
  backup: BackupService;
  pwa: PwaService;
  auth: AuthService;
}

function resolveMode(): DataMode {
  const raw = process.env.NEXT_PUBLIC_DATA_MODE ?? "local";
  if (raw !== "local") {
    console.warn(`Unknown NEXT_PUBLIC_DATA_MODE "${raw}", falling back to "local".`);
  }
  return "local";
}

export function createServices(mode: DataMode = resolveMode()): Services {
  switch (mode) {
    case "local": {
      const store = new LocalStore();
      const location = new BrowserLocationService();
      return {
        mode,
        people: store.people,
        intros: store.intros,
        gatherings: store.gatherings,
        settings: store.settings,
        mixer: store.mixer,
        reminders: store.reminders,
        changes: store,
        demo: store,
        location,
        voice: new BrowserVoiceService(),
        ai: new MockAiService(),
        notifications: new InAppNotificationService(store.people, store.reminders),
        share: new LocalShareService(store.people, location),
        messaging: new BrowserMessagingService(),
        backup: new BrowserBackupService({ me: ME, ...store }),
        pwa: new BrowserPwaService(),
        auth: new MockAuthService(ME),
      };
    }
  }
}

/** The active services for this app instance. */
export const services: Services = createServices();

export { ME };
export type * from "./ai";
export type * from "./auth";
export type * from "./backup";
export type * from "./location";
export type * from "./messaging";
export type * from "./notifications";
export type * from "./pwa";
export type * from "./repositories";
export type * from "./share";
export type * from "./voice";
