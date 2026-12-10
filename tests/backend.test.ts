import AsyncStorage from '@react-native-async-storage/async-storage';

import { localBackend, localFeedback } from '@/services/backend/local';
import { BackendError } from '@/services/backend/types';

const PROFILE = { name: 'Ada Lovelace', role: 'doctor' as const, specialty: 'nephrology' as const };

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('on-device stand-in backend', () => {
  it('says it is not connected to a server', () => {
    expect(localBackend.connected).toBe(false);
  });

  it('creates an account, signs in with any letter case, and never stores the password', async () => {
    const user = await localBackend.signUp('Ada@Example.com', 'correct horse', PROFILE);
    expect(user).toMatchObject({ email: 'ada@example.com', profile: PROFILE });

    const stored = await AsyncStorage.getItem('@caldoc_local/accounts');
    expect(stored).not.toContain('correct horse');

    await localBackend.signOut();
    expect(await localBackend.currentUser()).toBeNull();
    expect((await localBackend.signIn('  ADA@example.com', 'correct horse')).id).toBe(user.id);
  });

  it('gives the same message for an unknown email and a wrong password', async () => {
    await localBackend.signUp('ada@example.com', 'correct horse', PROFILE);
    const wrongPassword = localBackend.signIn('ada@example.com', 'nope').catch(e => e);
    const unknownEmail = localBackend.signIn('bob@example.com', 'nope').catch(e => e);
    const [a, b] = await Promise.all([wrongPassword, unknownEmail]);
    expect(a).toBeInstanceOf(BackendError);
    expect(a.message).toBe(b.message);
  });

  it('refuses a duplicate email', async () => {
    await localBackend.signUp('ada@example.com', 'correct horse', PROFILE);
    await expect(localBackend.signUp('ADA@example.com', 'another one', PROFILE)).rejects.toMatchObject({ field: 'email' });
  });

  it('saves and loads user data, and deletes it with the account', async () => {
    const user = await localBackend.signUp('ada@example.com', 'correct horse', PROFILE);
    expect(await localBackend.loadUserData()).toBeNull();
    await localBackend.saveUserData({ favorites: ['meld'], preferredUnits: { 'mg/dL|umol/L': 'umol/L' } });
    expect(await localBackend.loadUserData()).toEqual({ favorites: ['meld'], preferredUnits: { 'mg/dL|umol/L': 'umol/L' } });

    await localBackend.deleteAccount();
    expect(await localBackend.currentUser()).toBeNull();
    expect(await AsyncStorage.getItem(`@caldoc_local/user_data/${user.id}`)).toBeNull();
    await expect(localBackend.signIn('ada@example.com', 'correct horse')).rejects.toBeInstanceOf(BackendError);
  });

  it('needs a signed-in user for account data', async () => {
    await expect(localBackend.loadUserData()).rejects.toBeInstanceOf(BackendError);
    await expect(localBackend.updateProfile(PROFILE)).rejects.toBeInstanceOf(BackendError);
  });

  it('keeps feedback in order', async () => {
    await localBackend.sendFeedback({ kind: 'idea', message: 'First', platform: 'web' });
    await localBackend.sendFeedback({ kind: 'problem', message: 'Second', calculatorId: 'egfr', platform: 'web' });
    expect((await localFeedback()).map(f => f.message)).toEqual(['First', 'Second']);
  });
});
