import { Link, Redirect } from 'expo-router';
import Head from 'expo-router/head';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { CATEGORIES, type Category } from '@/calculators/types';
import { Button, ChoiceGroup, Notice, Page, SectionTitle, TextField, useTextStyles } from '@/components/ui';
import { themedStyles, useColors } from '@/context/ThemeContext';
import { optionProps } from '@/components/ui/webProps';
import { ACCOUNTS } from '@/constants/features';
import { useAuth } from '@/context/AuthContext';
import { BackendError, type Profile, type Role, ROLES } from '@/services/backend';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8;

const ROLE_OPTIONS = (Object.keys(ROLES) as Role[]).map(value => ({ value, label: ROLES[value] }));
const SPECIALTY_OPTIONS = [
  { value: 'none', label: 'None' },
  ...(Object.keys(CATEGORIES) as Category[])
    .map(value => ({ value, label: CATEGORIES[value] as string }))
    .sort((a, b) => a.label.localeCompare(b.label)),
];

type Errors = Partial<Record<'name' | 'email' | 'password' | 'role' | 'form', string>>;

/** Shows a backend failure under the field it concerns, or for the form as a whole. */
function errorsFrom(error: unknown): Errors {
  if (error instanceof BackendError) return { [error.field ?? 'form']: error.message };
  return { form: 'Something went wrong. Please try again.' };
}

function ProfileFields({
  name,
  setName,
  role,
  setRole,
  specialty,
  setSpecialty,
  errors,
}: {
  name: string;
  setName: (v: string) => void;
  role: Role | null;
  setRole: (v: Role) => void;
  specialty: string;
  setSpecialty: (v: string) => void;
  errors: Errors;
}) {
  return (
    <>
      <TextField label="Name" value={name} onChangeText={setName} autoComplete="name" textContentType="name" autoCapitalize="words" error={errors.name} testID="account-name" />
      <ChoiceGroup label="Role" options={ROLE_OPTIONS} value={role} onChange={setRole} error={errors.role} testID="account-role" />
      <ChoiceGroup
        label="Main specialty (optional)"
        options={SPECIALTY_OPTIONS}
        value={specialty}
        onChange={setSpecialty}
        testID="account-specialty"
      />
    </>
  );
}

const toSpecialty = (value: string): Category | null => (value === 'none' ? null : (value as Category));

function SignedOut() {
  const styles = useStyles();
  const textStyles = useTextStyles();
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'signIn' | 'signUp'>('signIn');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role | null>(null);
  const [specialty, setSpecialty] = useState('none');
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const next: Errors = {};
    if (!EMAIL.test(email.trim())) next.email = 'Enter a valid email address.';
    if (mode === 'signUp') {
      if (!name.trim()) next.name = 'Enter your name.';
      if (password.length < MIN_PASSWORD) next.password = `Use at least ${MIN_PASSWORD} characters.`;
      if (!role) next.role = 'Choose your role.';
    } else if (!password) {
      next.password = 'Enter your password.';
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    try {
      if (mode === 'signUp') {
        await signUp(email, password, { name: name.trim(), role: role!, specialty: toSpecialty(specialty) });
      } else {
        await signIn(email, password);
      }
    } catch (error) {
      setErrors(errorsFrom(error));
    } finally {
      setBusy(false);
    }
  };

  const switchMode = (next: 'signIn' | 'signUp') => {
    setMode(next);
    setErrors({});
  };

  return (
    <>
      <View style={styles.tabs} accessibilityRole="tablist">
        {(['signIn', 'signUp'] as const).map(key => (
          <Pressable
            key={key}
            testID={`account-tab-${key}`}
            accessibilityRole="tab"
            accessibilityState={{ selected: mode === key }}
            {...optionProps('tab', mode === key, mode === key)}
            onPress={() => switchMode(key)}
            style={[styles.tab, mode === key && styles.tabActive]}
          >
            <Text style={[styles.tabText, mode === key && styles.tabTextActive]}>{key === 'signIn' ? 'Sign in' : 'Create account'}</Text>
          </Pressable>
        ))}
      </View>

      {mode === 'signUp' ? (
        <Text style={[textStyles.muted, styles.intro]}>
          An account keeps your favourites and preferred units on all your devices. Calculator inputs are never stored.
        </Text>
      ) : null}

      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
        autoCapitalize="none"
        error={errors.email}
        testID="account-email"
      />
      <TextField
        label="Password"
        hint={mode === 'signUp' ? `At least ${MIN_PASSWORD} characters.` : undefined}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete={mode === 'signUp' ? 'new-password' : 'current-password'}
        textContentType={mode === 'signUp' ? 'newPassword' : 'password'}
        autoCapitalize="none"
        error={errors.password}
        onSubmitEditing={mode === 'signIn' ? submit : undefined}
        testID="account-password"
      />
      {mode === 'signUp' ? (
        <ProfileFields name={name} setName={setName} role={role} setRole={setRole} specialty={specialty} setSpecialty={setSpecialty} errors={errors} />
      ) : null}

      {errors.form ? (
        <Text style={styles.formError} accessibilityRole="alert">
          {errors.form}
        </Text>
      ) : null}
      {mode === 'signUp' ? (
        <Text style={[textStyles.muted, styles.legal]} testID="account-legal">
          How your data is used is explained on the{' '}
          <Link href="/about" style={styles.legalLink}>
            About page
          </Link>
          .
        </Text>
      ) : null}
      <Button label={mode === 'signUp' ? 'Create account' : 'Sign in'} onPress={submit} loading={busy} testID="account-submit" />
    </>
  );
}

function SignedIn() {
  const styles = useStyles();
  const textStyles = useTextStyles();
  const { user, signOut, updateProfile, deleteAccount } = useAuth();
  const profile = user!.profile;
  const [name, setName] = useState(profile.name);
  const [role, setRole] = useState<Role | null>(profile.role);
  const [specialty, setSpecialty] = useState<string>(profile.specialty ?? 'none');
  const [errors, setErrors] = useState<Errors>({});
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState<'save' | 'signOut' | 'delete' | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const save = async () => {
    if (!name.trim()) {
      setErrors({ name: 'Enter your name.' });
      return;
    }
    setErrors({});
    setBusy('save');
    try {
      const next: Profile = { name: name.trim(), role: role!, specialty: toSpecialty(specialty) };
      await updateProfile(next);
      setSaved(true);
    } catch (error) {
      setErrors(errorsFrom(error));
    } finally {
      setBusy(null);
    }
  };

  const run = async (action: 'signOut' | 'delete') => {
    setBusy(action);
    try {
      await (action === 'signOut' ? signOut() : deleteAccount());
    } catch (error) {
      setErrors(errorsFrom(error));
      setBusy(null);
    }
  };

  const edit = <T,>(setter: (value: T) => void) => (value: T) => {
    setter(value);
    setSaved(false);
  };

  return (
    <>
      <Text style={textStyles.body} testID="account-signed-in">
        Signed in as <Text style={styles.strong}>{user!.email}</Text>
      </Text>
      <Text style={[textStyles.muted, styles.intro]}>
        Your favourites and preferred units are saved to your account and follow you to other devices.
      </Text>

      <SectionTitle>Profile</SectionTitle>
      <ProfileFields
        name={name}
        setName={edit(setName)}
        role={role}
        setRole={edit(setRole)}
        specialty={specialty}
        setSpecialty={edit(setSpecialty)}
        errors={errors}
      />
      {errors.form ? (
        <Text style={styles.formError} accessibilityRole="alert">
          {errors.form}
        </Text>
      ) : null}
      <Button label={saved ? 'Saved' : 'Save profile'} onPress={save} loading={busy === 'save'} disabled={saved} testID="account-save" />

      <SectionTitle>Account</SectionTitle>
      <View style={styles.actions}>
        <Button label="Sign out" variant="secondary" onPress={() => run('signOut')} loading={busy === 'signOut'} testID="account-sign-out" />
        {confirmDelete ? (
          <View style={styles.confirm} testID="account-delete-confirm">
            <Text style={textStyles.body}>
              Delete your account? This removes your profile and the favourites and units saved to it. Favourites on this
              device stay.
            </Text>
            <View style={styles.confirmButtons}>
              <Button label="Delete permanently" variant="danger" onPress={() => run('delete')} loading={busy === 'delete'} testID="account-delete-confirm-button" />
              <Button label="Cancel" variant="secondary" onPress={() => setConfirmDelete(false)} testID="account-delete-cancel" />
            </View>
          </View>
        ) : (
          <Button label="Delete account" variant="link" onPress={() => setConfirmDelete(true)} testID="account-delete" />
        )}
      </View>
    </>
  );
}

export default function AccountRoute() {
  return ACCOUNTS ? <AccountScreen /> : <Redirect href="/" />;
}

function AccountScreen() {
  const colors = useColors();
  const { user, loading, connected } = useAuth();

  return (
    <Page title={user ? 'Your account' : 'Account'} subtitle={user ? undefined : 'Accounts are optional: every calculator works without one.'}>
      <Head>
        <title>Account | CalDoc</title>
      </Head>
      {!connected ? (
        <Notice testID="account-preview-notice">
          Preview: CalDoc is not yet connected to its server, so accounts are kept on this device only and do not sync to
          other devices yet.
        </Notice>
      ) : null}
      {loading ? <ActivityIndicator color={colors.primary} /> : user ? <SignedIn key={user.id} /> : <SignedOut />}
    </Page>
  );
}

const useStyles = themedStyles(colors =>
  StyleSheet.create({
    tabs: {
      flexDirection: 'row',
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      marginBottom: 20,
    },
    tab: {
      flex: 1,
      paddingVertical: 12,
      alignItems: 'center',
      borderBottomWidth: 2,
      borderBottomColor: 'transparent',
    },
    tabActive: {
      borderBottomColor: colors.primary,
    },
    tabText: {
      fontSize: 15,
      color: colors.textMuted,
      fontFamily: 'DMSans_500Medium',
    },
    tabTextActive: {
      color: colors.primary,
      fontFamily: 'DMSans_600SemiBold',
    },
    intro: {
      marginTop: 4,
      marginBottom: 16,
    },
    legal: {
      marginBottom: 14,
    },
    legalLink: {
      color: colors.primary,
      fontFamily: 'DMSans_600SemiBold',
    },
    strong: {
      fontFamily: 'DMSans_600SemiBold',
      color: colors.text,
    },
    formError: {
      color: colors.danger,
      fontSize: 14,
      marginBottom: 12,
      fontFamily: 'DMSans_500Medium',
    },
    actions: {
      gap: 12,
      alignItems: 'flex-start',
    },
    confirm: {
      alignSelf: 'stretch',
      gap: 12,
      padding: 16,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.danger,
      backgroundColor: colors.dangerTint,
    },
    confirmButtons: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
    },
  }),
);
