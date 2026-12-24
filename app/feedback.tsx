import { Link, useLocalSearchParams } from 'expo-router';
import Head from 'expo-router/head';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getCalculator } from '@/calculators';
import { StarIcon } from '@/components/icons';
import { Button, ChoiceGroup, Page, TextField, useTextStyles } from '@/components/ui';
import { themedStyles, useColors } from '@/context/ThemeContext';
import { optionProps } from '@/components/ui/webProps';
import { sendFeedback } from '@/services/feedback';
import { checkFeedback, FEEDBACK_KINDS, type FeedbackErrors, type FeedbackKind, isFeedbackKind, LIMITS } from '@/services/feedbackRules';

const KIND_OPTIONS = (Object.keys(FEEDBACK_KINDS) as FeedbackKind[]).map(value => ({ value, label: FEEDBACK_KINDS[value] }));

const NO_PATIENTS = 'Please do not include anything that could identify a patient.';

/** The message box, worded for what the feedback is about. */
const MESSAGE: Record<FeedbackKind, { label: string; hint: string }> = {
  formula: {
    label: 'Anything that would help us add it? (optional)',
    hint: `What you would use it for, or a link to the paper or guideline. ${NO_PATIENTS}`,
  },
  rating: { label: 'What should we improve? (optional)', hint: NO_PATIENTS },
  problem: {
    label: 'What went wrong?',
    hint: `What did you enter, what result did you get, and what did you expect? ${NO_PATIENTS}`,
  },
  other: { label: 'Your message', hint: NO_PATIENTS },
};

const RATINGS = ['Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

type Params = { calculator?: string; kind?: string; formula?: string };

export default function FeedbackRoute() {
  const params = useLocalSearchParams<Params>();
  // A new key starts the form afresh when a link opens it for something else.
  return <FeedbackScreen key={`${params.kind}|${params.calculator}|${params.formula}`} {...params} />;
}

function FeedbackScreen(params: Params) {
  const styles = useStyles();
  const textStyles = useTextStyles();
  const initialCalculator = typeof params.calculator === 'string' ? getCalculator(params.calculator) : undefined;

  const [kind, setKind] = useState<FeedbackKind>(isFeedbackKind(params.kind) ? params.kind : initialCalculator ? 'problem' : 'formula');
  const [calculatorId, setCalculatorId] = useState(initialCalculator?.id);
  const [formula, setFormula] = useState(typeof params.formula === 'string' ? params.formula.slice(0, LIMITS.formulaMax) : '');
  const [rating, setRating] = useState<number>();
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FeedbackErrors & { form?: string }>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const calculator = kind === 'problem' && calculatorId ? getCalculator(calculatorId) : undefined;

  const choose = (next: FeedbackKind) => {
    setKind(next);
    setErrors({});
  };

  const submit = async () => {
    const feedback = {
      kind,
      formula: kind === 'formula' ? formula.trim() : undefined,
      rating: kind === 'rating' ? rating : undefined,
      message: message.trim() || undefined,
      calculatorId: calculator?.id,
    };
    const problems = checkFeedback(feedback);
    setErrors(problems);
    if (Object.keys(problems).length > 0) return;

    setSending(true);
    try {
      await sendFeedback(feedback);
      setSent(true);
    } catch (error) {
      setErrors({ form: (error as Error).message });
    } finally {
      setSending(false);
    }
  };

  const startAgain = (next: FeedbackKind) => {
    choose(next);
    setFormula('');
    setRating(undefined);
    setMessage('');
    setSent(false);
  };

  if (sent) {
    return (
      <Page title="Thank you" testID="feedback-sent">
        <Text style={textStyles.body}>
          {kind === 'formula'
            ? `Your request for “${formula.trim()}” has been sent. Requests help decide which calculators are added next.`
            : kind === 'rating'
              ? 'Your rating has been sent.'
              : 'Your message has been sent.'}
        </Text>
        <View style={styles.actions}>
          <Button
            label={kind === 'formula' ? 'Request another calculator' : 'Request a calculator'}
            variant="secondary"
            onPress={() => startAgain('formula')}
            testID="feedback-again"
          />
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
    <Page title="Feedback" subtitle="Ask for a formula you would like to see, rate CalDoc, or tell us about a problem.">
      <Head>
        <title>Feedback | CalDoc</title>
      </Head>

      <ChoiceGroup label="What would you like to do?" options={KIND_OPTIONS} value={kind} onChange={choose} testID="feedback-kind" />

      {kind === 'formula' ? (
        <TextField
          label="Which formula or score?"
          value={formula}
          onChangeText={setFormula}
          placeholder="For example, Ranson criteria"
          maxLength={LIMITS.formulaMax}
          error={errors.formula}
          testID="feedback-formula"
        />
      ) : null}

      {kind === 'rating' ? <StarRating value={rating} onChange={setRating} error={errors.rating} /> : null}

      {calculator ? (
        <View style={styles.about} testID="feedback-calculator">
          <Text style={styles.aboutText}>
            About: <Text style={styles.aboutName}>{calculator.name}</Text>
          </Text>
          <Button label="Not about this calculator" variant="link" onPress={() => setCalculatorId(undefined)} testID="feedback-clear-calculator" />
        </View>
      ) : null}

      <TextField
        {...MESSAGE[kind]}
        value={message}
        onChangeText={setMessage}
        multiline
        maxLength={LIMITS.messageMax}
        error={errors.message}
        testID="feedback-message"
      />

      {errors.form ? (
        <Text style={styles.formError} accessibilityRole="alert" testID="feedback-error">
          {errors.form}
        </Text>
      ) : null}
      <Button
        label={kind === 'formula' ? 'Send request' : kind === 'rating' ? 'Send rating' : 'Send message'}
        onPress={submit}
        loading={sending}
        testID="feedback-submit"
      />
      <Text style={[textStyles.muted, styles.privacy]}>
        No name or email is collected, so we cannot reply.{' '}
        <Link href="/about" testID="feedback-privacy" style={styles.privacyLink}>
          How feedback is used
        </Link>
      </Text>
    </Page>
  );
}

function StarRating({ value = 0, onChange, error }: { value?: number; onChange: (value: number) => void; error?: string }) {
  const styles = useStyles();
  const colors = useColors();
  return (
    <View style={styles.rating}>
      <Text style={styles.ratingLabel}>How would you rate CalDoc?</Text>
      <View style={styles.stars} accessibilityRole="radiogroup" accessibilityLabel="How would you rate CalDoc?">
        {RATINGS.map((name, index) => {
          const stars = index + 1;
          return (
            <Pressable
              key={name}
              testID={`feedback-star-${stars}`}
              accessibilityRole="radio"
              accessibilityLabel={`${stars} ${stars === 1 ? 'star' : 'stars'}: ${name}`}
              accessibilityState={{ checked: stars === value }}
              {...optionProps('radio', stars === value, value ? stars === value : stars === 1)}
              onPress={() => onChange(stars)}
              style={styles.star}
            >
              <StarIcon size={34} color={stars <= value ? colors.primary : colors.textMuted} weight={stars <= value ? 'fill' : 'regular'} />
            </Pressable>
          );
        })}
        <Text style={styles.ratingName}>{value ? RATINGS[value - 1] : ''}</Text>
      </View>
      {error ? (
        <Text style={styles.ratingError} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const useStyles = themedStyles(colors =>
  StyleSheet.create({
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
    rating: {
      marginBottom: 18,
    },
    ratingLabel: {
      fontSize: 15,
      color: colors.textSecondary,
      fontFamily: 'DMSans_500Medium',
      marginBottom: 4,
    },
    stars: {
      flexDirection: 'row',
      alignItems: 'center',
      // The stars' own padding would otherwise indent the first one.
      marginLeft: -6,
    },
    star: {
      padding: 6,
    },
    ratingName: {
      marginLeft: 8,
      fontSize: 15,
      color: colors.textSecondary,
      fontFamily: 'DMSans_500Medium',
    },
    ratingError: {
      color: colors.danger,
      fontSize: 13,
      marginTop: 4,
      fontFamily: 'DMSans_400Regular',
    },
    actions: {
      marginTop: 24,
      gap: 4,
    },
    link: {
      paddingVertical: 12,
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
  }),
);
