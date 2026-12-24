import { Link, Redirect, useLocalSearchParams } from 'expo-router';
import Head from 'expo-router/head';
import { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { getCalculator } from '@/calculators';
import { Button, ChoiceGroup, Notice, Page, TextField, textStyles } from '@/components/ui';
import { colors } from '@/constants/colors';
import { ACCOUNTS_AND_FEEDBACK } from '@/constants/features';
import { useAuth } from '@/context/AuthContext';
import { backend, FEEDBACK_KINDS, type FeedbackKind } from '@/services/backend';

const MIN_LENGTH = 10;
const MAX_LENGTH = 2000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const KIND_OPTIONS = (Object.keys(FEEDBACK_KINDS) as FeedbackKind[]).map(value => ({ value, label: FEEDBACK_KINDS[value] }));

const isKind = (value: unknown): value is FeedbackKind =>
  typeof value === 'string' && Object.prototype.hasOwnProperty.call(FEEDBACK_KINDS, value);

export default function FeedbackRoute() {
  return ACCOUNTS_AND_FEEDBACK ? <FeedbackScreen /> : <Redirect href="/" />;
}

function FeedbackScreen() {
  const params = useLocalSearchParams<{ calculator?: string; kind?: string }>();
  const { user } = useAuth();
  const initialCalculator = typeof params.calculator === 'string' ? getCalculator(params.calculator) : undefined;

  const [kind, setKind] = useState<FeedbackKind>(isKind(params.kind) ? params.kind : initialCalculator ? 'problem' : 'idea');
  const [calculatorId, setCalculatorId] = useState(initialCalculator?.id);
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState(user?.email ?? '');
  const [errors, setErrors] = useState<{ message?: string; email?: string; form?: string }>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const calculator = calculatorId ? getCalculator(calculatorId) : undefined;

  const submit = async () => {
    const trimmed = message.trim();
    const next: typeof errors = {};
    if (trimmed.length < MIN_LENGTH) next.message = `Please write at least ${MIN_LENGTH} characters.`;
    if (email.trim() && !EMAIL.test(email.trim())) next.email = 'Enter a valid email address, or leave it empty.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSending(true);
    try {
      await backend.sendFeedback({
        kind,
        message: trimmed,
        email: email.trim() || undefined,
        calculatorId: calculator?.id,
        userId: user?.id,
        platform: Platform.OS,
      });
      setSent(true);
    } catch {
      setErrors({ form: 'Your feedback could not be sent. Please try again.' });
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <Page title="Thank you" testID="feedback-sent">
        <Text style={textStyles.body}>
          {backend.connected
            ? 'Your feedback has been sent to the CalDoc team.'
            : 'Your feedback has been recorded on this device. It will reach the CalDoc team once feedback is connected to a server.'}
          {email.trim() && backend.connected ? ' We may reply to the email you gave.' : ''}
        </Text>
        <View style={styles.actions}>
          {calculator ? (
            <Link href={{ pathname: '/calculator/[id]', params: { id: calculator.id } }} style={styles.link}>
              Back to {calculator.name}
            </Link>
          ) : null}
          <Link href="/" style={styles.link}>
            Go to all calculators
          </Link>
        </View>
      </Page>
    );
  }

  return (
    <Page
      title="Feedback"
      subtitle="Report a problem with a calculator, suggest a new one, or tell us how CalDoc could be better."
    >
      <Head>
        <title>Feedback | CalDoc</title>
      </Head>
      {!backend.connected ? (
        <Notice testID="feedback-preview-notice">
          Preview: CalDoc is not yet connected to its server, so feedback is kept on this device and not sent.
        </Notice>
      ) : null}

      <ChoiceGroup label="What is it about?" options={KIND_OPTIONS} value={kind} onChange={setKind} testID="feedback-kind" />

      {calculator ? (
        <View style={styles.about} testID="feedback-calculator">
          <Text style={styles.aboutText}>
            About: <Text style={styles.aboutName}>{calculator.name}</Text>
          </Text>
          <Button label="Not about this calculator" variant="link" onPress={() => setCalculatorId(undefined)} testID="feedback-clear-calculator" />
        </View>
      ) : null}

      <TextField
        label="Your message"
        hint={
          kind === 'problem'
            ? 'What did you enter, what result did you get, and what did you expect? Please do not include patient-identifiable information.'
            : 'Please do not include patient-identifiable information.'
        }
        value={message}
        onChangeText={setMessage}
        multiline
        maxLength={MAX_LENGTH}
        error={errors.message}
        testID="feedback-message"
      />
      <TextField
        label="Your email (optional)"
        hint="Only if you would like a reply."
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
        autoCapitalize="none"
        error={errors.email}
        testID="feedback-email"
      />

      {errors.form ? (
        <Text style={styles.formError} accessibilityRole="alert">
          {errors.form}
        </Text>
      ) : null}
      <Button label="Send feedback" onPress={submit} loading={sending} testID="feedback-submit" />
      <Text style={[textStyles.muted, styles.privacy]}>
        How we use feedback is explained on the{' '}
        <Link href="/about" testID="feedback-privacy" style={styles.privacyLink}>
          About page
        </Link>
        .
      </Text>
    </Page>
  );
}

const styles = StyleSheet.create({
  about: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    backgroundColor: colors.primaryTint,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginBottom: 18,
  },
  aboutText: {
    fontSize: 15,
    color: colors.textSecondary,
    fontFamily: 'DMSans_400Regular',
  },
  aboutName: {
    fontFamily: 'DMSans_600SemiBold',
    color: colors.text,
  },
  actions: {
    marginTop: 24,
    gap: 12,
  },
  link: {
    fontSize: 16,
    color: colors.primary,
    fontFamily: 'DMSans_600SemiBold',
  },
  privacy: {
    marginTop: 14,
  },
  privacyLink: {
    color: colors.primary,
    fontFamily: 'DMSans_600SemiBold',
  },
  formError: {
    color: colors.danger,
    fontSize: 14,
    marginBottom: 12,
    fontFamily: 'DMSans_500Medium',
  },
});
