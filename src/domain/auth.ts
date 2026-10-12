/** Light validation for the sign-in form; the only thing the demo sign-in checks. */
export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export const SIGN_IN_PROVIDERS = ["apple", "google"] as const;
export type SignInProvider = (typeof SIGN_IN_PROVIDERS)[number];
