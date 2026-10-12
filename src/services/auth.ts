import type { SignInProvider } from "@/domain/auth";
import type { Me } from "@/domain/types";

export type SignInMethod =
  | { kind: "password"; email: string; password: string }
  | { kind: "provider"; provider: SignInProvider };

/** Sign-in. The only place that would talk to an identity provider. */
export interface AuthService {
  /** Resolves with the signed-in owner; rejects when sign-in fails. */
  signIn(method: SignInMethod): Promise<Me>;
  signOut(): Promise<void>;
  /** The owner for this session, if signed in. */
  currentUser(): Promise<Me | undefined>;
}

/**
 * MOCK: there is no identity provider. Any email and password, or either
 * provider button, signs in as the demo owner after a short pause. The
 * session lives in memory only, so every launch asks again.
 */
export class MockAuthService implements AuthService {
  private user: Me | undefined;

  constructor(
    private owner: Me,
    private delayMs = 600,
  ) {}

  async signIn(method: SignInMethod) {
    if (method.kind === "password" && !method.email.trim()) throw new Error("Enter your email");
    await new Promise((r) => setTimeout(r, this.delayMs));
    this.user = this.owner;
    return this.user;
  }

  async signOut() {
    this.user = undefined;
  }

  async currentUser() {
    return this.user;
  }
}
