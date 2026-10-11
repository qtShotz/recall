import { APP_NAME } from "@/config";
import { backupFilename } from "@/domain/backup";
import type { Backup, Me } from "@/domain/types";
import type {
  GatheringRepository,
  IntroRepository,
  PeopleRepository,
  ReminderRepository,
  SettingsRepository,
} from "./repositories";

/** "Export all my data". The only place that creates file downloads. */
export interface BackupService {
  /** Everything in the notebook as one JSON document. */
  exportAll(): Promise<Backup>;
  /** Hands the export to the device as a .json file. Resolves to the filename. */
  download(): Promise<string>;
}

interface Sources {
  me: Me;
  people: PeopleRepository;
  intros: IntroRepository;
  gatherings: GatheringRepository;
  settings: SettingsRepository;
  reminders: ReminderRepository;
}

export class BrowserBackupService implements BackupService {
  constructor(
    private sources: Sources,
    private now: () => Date = () => new Date(),
  ) {}

  async exportAll(): Promise<Backup> {
    const s = this.sources;
    const [people, intros, gatherings, settings, reminders] = await Promise.all([
      s.people.list(),
      s.intros.list(),
      s.gatherings.list(),
      s.settings.get(),
      s.reminders.list(),
    ]);
    return {
      app: APP_NAME,
      version: 1,
      exportedAt: this.now().toISOString(),
      me: s.me,
      people,
      intros,
      gatherings,
      settings,
      reminders,
    };
  }

  async download() {
    const backup = await this.exportAll();
    const filename = backupFilename(this.now());
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    // Give the browser a tick to start the download before revoking.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return filename;
  }
}
