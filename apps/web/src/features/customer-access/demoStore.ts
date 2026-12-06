import { demoAccounts, demoCode, demoPassword } from './demoAccounts';
import { readSignupDetails, type AccountType, type ShippingMode } from './signupDetails';

export type CustomerProfile = {
  id: string;
  name: string;
  type: AccountType;
  email: string;
  branch: string;
  mode: ShippingMode;
  mailbox: string;
  parish?: string;
  address1?: string;
  address2?: string;
  phone?: string;
  contactEmail?: string;
  contactPhone?: string;
  billingEmail?: string;
  referralSource?: string;
  referralCode?: string;
  maskedTrn?: string;
  contactName?: string;
  billingContact?: string;
  documentCount?: number;
};

type StoredAccount = { profile: CustomerProfile; passwordDigest: string; verified: boolean };
type Challenge = { email: string; expiresAt: number };
type Store = {
  accounts: StoredAccount[];
  seedOverrides: Record<string, string>;
  activeId: string | null;
  verification?: Challenge;
  reset?: Challenge;
};

const storeKey = 'surreil-customer-preview-v1';
const accountsKey = 'surreil-demo-account-directory-v1';
const duration = 10 * 60 * 1000;

function readStore(): Store {
  const tab = JSON.parse(sessionStorage.getItem(storeKey) ?? '{}') as Partial<Store>;
  const directory = JSON.parse(localStorage.getItem(accountsKey) ?? '{}') as Pick<
    Partial<Store>,
    'accounts' | 'seedOverrides'
  >;
  const accounts = (directory.accounts ?? tab.accounts ?? []).map((account) => {
    const local = tab.accounts?.find(({ profile }) => profile.id === account.profile.id);
    return { ...account, profile: { ...local?.profile, ...account.profile } };
  });
  return {
    ...tab,
    accounts,
    seedOverrides: directory.seedOverrides ?? tab.seedOverrides ?? {},
    activeId: tab.activeId ?? null,
  };
}

function save(store: Store) {
  localStorage.setItem(
    accountsKey,
    JSON.stringify({
      seedOverrides: store.seedOverrides,
      accounts: store.accounts.map(({ profile, ...account }) => ({
        ...account,
        profile: {
          id: profile.id,
          name: profile.name,
          type: profile.type,
          email: profile.email,
          branch: profile.branch,
          mode: profile.mode,
          mailbox: profile.mailbox,
          contactName: profile.contactName,
        },
      })),
    }),
  );
  sessionStorage.setItem(storeKey, JSON.stringify(store));
}

async function digest(id: string, password: string) {
  const bytes = new TextEncoder().encode(id + ':' + password);
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))).join(',');
}

function lookup(store: Store, email: string) {
  const account = store.accounts.find((item) => item.profile.email === email);
  const seed = demoAccounts.find((item) => item.email === email);
  return { account, seed };
}

function challenge(email: string): Challenge {
  return { email, expiresAt: Date.now() + duration };
}

function verifyCode(request: Challenge | undefined, code: string) {
  if (!request || request.expiresAt <= Date.now())
    throw new Error('This code expired. Request a new code.');
  if (code !== demoCode) throw new Error('Enter the six-digit demo code shown above.');
  return request.email;
}

export function getActiveCustomer(): CustomerProfile | null {
  const store = readStore();
  return (
    store.accounts.find(({ profile, verified }) => verified && profile.id === store.activeId)
      ?.profile ??
    demoAccounts.find(({ id }) => id === store.activeId) ??
    null
  );
}

export function signOutCustomer() {
  const store = readStore();
  save({ ...store, activeId: null });
}

export async function signInCustomer(email: string, password: string) {
  email = email.trim().toLowerCase();
  const { account, seed } = lookup(readStore(), email);
  const profile = account?.profile ?? seed;
  if (!profile) throw new Error('Email or password is incorrect.');
  const passwordDigest = await digest(profile.id, password);
  const store = readStore();
  const expected =
    store.accounts.find(({ profile: item }) => item.id === profile.id)?.passwordDigest ??
    store.seedOverrides[profile.id];
  if (expected ? passwordDigest !== expected : password !== demoPassword) {
    throw new Error('Email or password is incorrect.');
  }
  if (account && !account.verified) {
    save({ ...store, activeId: null, verification: challenge(email) });
    return '/verify-email';
  }
  save({ ...store, activeId: profile.id });
  return '/customer/dashboard';
}

export async function registerCustomer(data: FormData, type: AccountType) {
  const { profile, password } = readSignupDetails(data, type);
  const id = crypto.randomUUID();
  const passwordDigest = await digest(id, password);
  const store = readStore();
  const { account, seed } = lookup(store, profile.email);
  if (account || seed)
    throw new Error('This email already has a demo account. Log in to continue.');

  const { branchCode, ...savedProfile } = profile;
  const serial = String(store.accounts.length + 3).padStart(4, '0');
  store.accounts.push({
    profile: {
      ...savedProfile,
      id,
      mailbox: `SURE-${branchCode}-${profile.mode.toUpperCase()}${serial}`,
    },
    passwordDigest,
    verified: false,
  });
  save({ ...store, activeId: null, verification: challenge(profile.email) });
}

export function getPendingVerification() {
  return readStore().verification?.email ?? null;
}

export function resendVerification() {
  const store = readStore();
  if (!store.verification) throw new Error('Start from the sign-up or login page.');
  save({ ...store, verification: challenge(store.verification.email) });
}

export function verifyCustomer(code: string) {
  const store = readStore();
  const email = verifyCode(store.verification, code);
  const { account } = lookup(store, email);
  if (!account || account.verified) throw new Error('Log in to continue.');
  account.verified = true;
  save({ ...store, activeId: account.profile.id, verification: undefined });
}

export function beginReset(email: string) {
  email = email.trim().toLowerCase();
  const store = readStore();
  const { account, seed } = lookup(store, email);
  if (!seed && !account?.verified) throw new Error('Use the email of a verified demo account.');
  save({ ...store, reset: challenge(email) });
}

export function confirmResetCode(code: string) {
  verifyCode(readStore().reset, code);
}

export async function resetCustomerPassword(code: string, password: string) {
  const request = readStore().reset;
  const email = verifyCode(request, code);
  const { account, seed } = lookup(readStore(), email);
  const id = account?.profile.id ?? seed?.id;
  if (!id) throw new Error('Request a new reset code.');
  const passwordDigest = await digest(id, password);

  const store = readStore();
  if (store.reset?.email !== email || store.reset?.expiresAt !== request?.expiresAt) {
    throw new Error('Request a new reset code.');
  }
  verifyCode(store.reset, code);
  const existing = lookup(store, email).account;
  if (existing) existing.passwordDigest = passwordDigest;
  else store.seedOverrides[id] = passwordDigest;
  save({ ...store, reset: undefined, activeId: store.activeId === id ? null : store.activeId });
}
