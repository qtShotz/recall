/** "recall-export-2026-10-11.json": local calendar date, lowercase app name. */
export function backupFilename(now: Date, appName = "recall"): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${appName.toLowerCase()}-export-${y}-${m}-${d}.json`;
}
