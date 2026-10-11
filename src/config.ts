/** The single source of truth for the app's working name. */
export const APP_NAME = "Recall";

export const APP_TAGLINE = "A private notebook for the people you meet.";

/**
 * MOCK: the demo only seeds a handful of people, but the header should read
 * like an established notebook ("47 met"). Added to the real count for display.
 */
export const DEMO_MET_OFFSET = 41;

/** Routes that take over the whole screen: no bottom tab bar. */
export const FULL_SCREEN_ROUTES: RegExp[] = [
  /^\/capture/,
  /\/nudge(\/|$)/, // /people/[id]/nudge
  /^\/privacy/,
  /^\/add-me/,
  /^\/add\//, // the other person's public page: no app chrome at all
  /^\/mixer/,
  /^\/gather/,
  /^\/intro/,
];

export function isFullScreenRoute(pathname: string): boolean {
  return FULL_SCREEN_ROUTES.some((re) => re.test(pathname));
}

/** Pages the other person opens on their own device: no owner-only overlays (lock, welcome). */
export function isPublicRoute(pathname: string): boolean {
  return /^\/add\//.test(pathname);
}

/** Phone viewport the UI is designed for (and framed to on desktop). */
export const PHONE_WIDTH = 390;
export const PHONE_HEIGHT = 844;
