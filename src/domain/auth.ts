/** Light validation for the sign-in form: a hint, never a gate in the demo. */
export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

/** "abe@school.edu" → "Abe"; the sign-in greets by first name when it can. */
export function nameFromEmail(email: string): string | undefined {
  const local = email.trim().split("@")[0];
  if (!local) return undefined;
  const first = local.split(/[._-]/)[0];
  return first ? first.charAt(0).toUpperCase() + first.slice(1) : undefined;
}

export const SIGN_IN_PROVIDERS = ["apple", "google"] as const;
export type SignInProvider = (typeof SIGN_IN_PROVIDERS)[number];
