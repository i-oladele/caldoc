import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

import { type Backend, BackendError, type Feedback, type Profile, type User, type UserData } from './types';

/**
 * A stand-in backend that keeps accounts and feedback on this device, so every screen and flow
 * can be built and tested before a real service is connected. Nothing leaves the device: an
 * account exists only in this browser or app install, and feedback is not sent to anyone.
 * Passwords are stored only as salted SHA-256 hashes.
 */
const KEYS = {
  accounts: '@caldoc_local/accounts',
  session: '@caldoc_local/session',
  userData: (id: string) => `@caldoc_local/user_data/${id}`,
  feedback: '@caldoc_local/feedback',
};

interface StoredAccount {
  id: string;
  email: string;
  salt: string;
  passwordHash: string;
  profile: Profile;
}

const normaliseEmail = (email: string) => email.trim().toLowerCase();

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const stored = await AsyncStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : fallback;
  } catch {
    return fallback;
  }
}

const writeJson = (key: string, value: unknown) => AsyncStorage.setItem(key, JSON.stringify(value));

const hash = (salt: string, password: string) =>
  Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);

const toUser = ({ id, email, profile }: StoredAccount): User => ({ id, email, profile });

async function accounts() {
  return readJson<Record<string, StoredAccount>>(KEYS.accounts, {});
}

async function sessionAccount(): Promise<StoredAccount | null> {
  const id = await AsyncStorage.getItem(KEYS.session);
  if (!id) return null;
  return Object.values(await accounts()).find(account => account.id === id) ?? null;
}

async function requireSession(): Promise<StoredAccount> {
  const account = await sessionAccount();
  if (!account) throw new BackendError('You are signed out. Please sign in again.');
  return account;
}

export const localBackend: Backend = {
  connected: false,

  async currentUser() {
    const account = await sessionAccount();
    return account ? toUser(account) : null;
  },

  async signUp(email, password, profile) {
    const key = normaliseEmail(email);
    const all = await accounts();
    if (all[key]) {
      throw new BackendError('An account with this email already exists. Sign in instead.', 'email');
    }
    const salt = Crypto.randomUUID();
    const account: StoredAccount = {
      id: Crypto.randomUUID(),
      email: key,
      salt,
      passwordHash: await hash(salt, password),
      profile,
    };
    await writeJson(KEYS.accounts, { ...all, [key]: account });
    await AsyncStorage.setItem(KEYS.session, account.id);
    return toUser(account);
  },

  async signIn(email, password) {
    const account = (await accounts())[normaliseEmail(email)];
    // The same message either way, so the form doesn't reveal which emails have accounts.
    if (!account || (await hash(account.salt, password)) !== account.passwordHash) {
      throw new BackendError('The email or password is not right.', 'password');
    }
    await AsyncStorage.setItem(KEYS.session, account.id);
    return toUser(account);
  },

  async signOut() {
    await AsyncStorage.removeItem(KEYS.session);
  },

  async updateProfile(profile) {
    const account = await requireSession();
    const updated = { ...account, profile };
    await writeJson(KEYS.accounts, { ...(await accounts()), [account.email]: updated });
    return toUser(updated);
  },

  async deleteAccount() {
    const account = await requireSession();
    const { [account.email]: _deleted, ...rest } = await accounts();
    await writeJson(KEYS.accounts, rest);
    await AsyncStorage.multiRemove([KEYS.session, KEYS.userData(account.id)]);
  },

  async loadUserData() {
    const account = await requireSession();
    return readJson<UserData | null>(KEYS.userData(account.id), null);
  },

  async saveUserData(data) {
    const account = await requireSession();
    await writeJson(KEYS.userData(account.id), data);
  },

  async sendFeedback(feedback: Feedback) {
    const saved = await readJson<(Feedback & { sentAt: string })[]>(KEYS.feedback, []);
    await writeJson(KEYS.feedback, [...saved, { ...feedback, sentAt: new Date().toISOString() }]);
  },
};

/** Feedback the stand-in has kept on this device (for testing; a real backend stores it centrally). */
export const localFeedback = () => readJson<(Feedback & { sentAt: string })[]>(KEYS.feedback, []);
