import type { Category } from '@/calculators/types';

export const ROLES = {
  doctor: 'Doctor',
  nurse: 'Nurse or midwife',
  pharmacist: 'Pharmacist',
  student: 'Student',
  other: 'Other healthcare professional',
} as const;

export type Role = keyof typeof ROLES;

export interface Profile {
  name: string;
  role: Role;
  /** The user's main specialty, used to personalise the home screen. */
  specialty: Category | null;
}

export interface User {
  id: string;
  email: string;
  profile: Profile;
}

/** What an account keeps in step across the user's devices. */
export interface UserData {
  favorites: string[];
  /** Preferred unit per set of units (see unitSetKey in calculators/form.ts). */
  preferredUnits: Record<string, string>;
}

/** A failure the user can act on (wrong password, email already registered...). */
export class BackendError extends Error {
  constructor(
    message: string,
    /** Which form field the message belongs under, if any. */
    readonly field?: 'email' | 'password',
  ) {
    super(message);
    this.name = 'BackendError';
  }
}

/**
 * Everything accounts need from a server (feedback has its own: services/feedback.ts). The app talks only to this interface, so connecting
 * Supabase, Firebase or another service means writing one new implementation (see index.ts).
 */
export interface Backend {
  /** False while the stand-in that keeps everything on this device is in use. */
  readonly connected: boolean;

  currentUser(): Promise<User | null>;
  signUp(email: string, password: string, profile: Profile): Promise<User>;
  signIn(email: string, password: string): Promise<User>;
  signOut(): Promise<void>;
  updateProfile(profile: Profile): Promise<User>;
  /** App stores require that users can delete their account from inside the app. */
  deleteAccount(): Promise<void>;

  loadUserData(): Promise<UserData | null>;
  saveUserData(data: UserData): Promise<void>;
}
