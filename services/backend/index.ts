import { localBackend } from './local';
import type { Backend } from './types';

/**
 * The backend the app uses. For now this is the on-device stand-in: accounts and feedback work,
 * but stay on the device, and the account and feedback screens say so.
 *
 * To connect a real service (e.g. Supabase or Firebase), write a module that implements the
 * Backend interface in ./types.ts with `connected: true`, and export it here instead.
 */
export const backend: Backend = localBackend;

export * from './types';
