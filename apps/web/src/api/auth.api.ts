import { z } from "zod";
import { api, setUnauthorizedHandler } from "@/lib/api";

import type {
  RegistrationInput,
  RegisteredCustomer,
  AuthSession,
  ApiAuthSession,
  UserRole,
} from "@/types/auth";

export const LOCAL_DEMO_CHALLENGE_KEY = "surreil:local-otp";
export const VERIFICATION_EMAIL_KEY = "surreil:verification-email";

export const AUTH_EVENT = "sorreil:auth-updated";

const tokens: Record<UserRole, string | null> = {
  admin: null,
  customer: null,
};

const sessions: Record<UserRole, AuthSession | null> = {
  admin: null,
  customer: null,
};

function notifyUpdate() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_EVENT));
  }
}

const authSessionSchema = z.object({
  userId: z.string().min(1),
  email: z.string().email(),
  role: z.enum(["admin", "customer"]),
  mailboxId: z.string().nullish().transform(value => value ?? undefined),
});

const loginResponseSchema = authSessionSchema.extend({ token: z.string().min(1) });

function storageKey(role: UserRole) {
  return `sorreil.auth.token.v1.${role}`;
}

function storeToken(role: UserRole, token: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (token) window.sessionStorage.setItem(storageKey(role), token);
    else window.sessionStorage.removeItem(storageKey(role));
  } catch {
    // The active session remains in memory when storage is unavailable.
  }
}

function clearSession(role: UserRole) {
  tokens[role] = null;
  sessions[role] = null;
  storeToken(role, null);
  notifyUpdate();
}

setUnauthorizedHandler(token => {
  for (const role of ["admin", "customer"] as const) {
    if (tokens[role] === token) clearSession(role);
  }
});

export function getAdminToken() {
  return tokens.admin;
}

export function getCustomerToken() {
  return tokens.customer;
}

export function getSession(role: UserRole): AuthSession | null {
  return sessions[role];
}

function requireToken(role: UserRole): string {
  const token = tokens[role];

  if (!token) {
    throw new Error("Please log in again.");
  }

  return token;
}

function saveSession(result: ApiAuthSession): AuthSession {
  const session: AuthSession = {
    userId: result.userId,
    email: result.email,
    role: result.role,
    mailboxId: result.mailboxId,
  };

  tokens[result.role] = result.token;
  sessions[result.role] = session;
  storeToken(result.role, result.token);

  notifyUpdate();

  return session;
}

export async function listRegisteredCustomers():
  Promise<RegisteredCustomer[]> {
  return api<RegisteredCustomer[]>(
    "/admin/customers/registered",
    {
      token: requireToken("admin"),
    }
  );
}

type RegistrationResult = RegisteredCustomer & { demoChallenge?: string; verificationEmailSent?: boolean };

export async function registerCustomer(
  input: RegistrationInput & { password: string }
): Promise<RegistrationResult> {
  const customer = await api<RegistrationResult>(
    "/auth/register",
    {
      method: "POST",
      body: {
        ...input,
        email: input.email.trim().toLowerCase(),
      },
    }
  );

  notifyUpdate();

  return customer;
}

export async function verifyEmail(input: { token: string } | { email: string; code: string }) {
  const result = await api<RegisteredCustomer>(
    "/auth/verify-email",
    {
      method: "POST",
      body: "token" in input ? input : { ...input, email: input.email.trim().toLowerCase() },
    }
  );

  notifyUpdate();

  return result;
}

export function verifyLocalOtp(token: string, code: string) {
  return api<RegisteredCustomer>("/auth/verify-local-otp", { method: "POST", body: { token, code } });
}

export async function resendVerification(email: string) {
  return api<{ message: string }>(
    "/auth/resend-verification",
    {
      method: "POST",
      body: {
        email: email.trim().toLowerCase(),
      },
    }
  );
}

async function login(
  email: string,
  password: string,
  role: UserRole
): Promise<AuthSession> {
  const payload = await api<unknown>(
    "/auth/login",
    {
      method: "POST",
      body: {
        email: email.trim().toLowerCase(),
        password,
        role,
      },
    }
  );

  const result = loginResponseSchema.parse(payload);
  if (result.role !== role) {
    throw new Error("Invalid account role.");
  }

  return saveSession(result);
}

export async function loginCustomer(
  email: string,
  password: string
): Promise<AuthSession> {
  return login(email, password, "customer");
}

export async function loginAdmin(
  email: string,
  password: string
): Promise<AuthSession> {
  return login(email, password, "admin");
}

export async function getCurrentCustomer():
  Promise<RegisteredCustomer | null> {
  const token = getCustomerToken();

  if (!token) return null;

  return api<RegisteredCustomer>(
    "/customer/me",
    { token }
  );
}

export async function refreshSession(role: UserRole): Promise<AuthSession | null> {
  if (typeof window === "undefined") return null;

  let token = tokens[role];
  if (!token) {
    try {
      token = window.sessionStorage.getItem(storageKey(role));
    } catch {
      return null;
    }
  }
  if (!token) return null;
  tokens[role] = token;

  try {
    const payload = await api<unknown>("/auth/session", { token });
    if (tokens[role] !== token) return sessions[role];

    const result = authSessionSchema.safeParse(payload);
    if (!result.success || result.data.role !== role) {
      clearSession(role);
      throw new Error("Unable to validate your session.");
    }

    sessions[role] = result.data;
    notifyUpdate();
    return result.data;
  } catch (error) {
    const status = (error as { status?: number }).status;
    if (status === 401) return sessions[role];
    if (status === 403 && tokens[role] === token) {
      clearSession(role);
      return null;
    }
    throw error;
  }
}

export async function logout(role: UserRole): Promise<void> {
  const token = tokens[role];

  clearSession(role);
  if (!token) return;

  try {
    await api<void>("/auth/logout", { method: "POST", token });
  } catch (error) {
    if ((error as { status?: number }).status !== 401) throw error;
  }
}
