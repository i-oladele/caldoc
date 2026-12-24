import { Link } from 'expo-router';
import Head from 'expo-router/head';
import { type ComponentRef, useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Keyboard, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatResult, initialValues, runCalculator, unitKey, unitSetKey, withUnit } from '@/calculators/form';
import type { CalculationResult, CalculatorConfig, CalculatorValues } from '@/calculators/types';
import { FavoriteButton } from '@/components/FavoriteButton';
import { ACCOUNTS_AND_FEEDBACK } from '@/constants/features';
import { useRecents } from '@/context/RecentsContext';
import { categoryName } from '@/data/calculations';
import { useUnitPreferences } from '@/context/UnitPreferencesContext';
import { CalculatorForm, type ViewRef } from './CalculatorForm';
import { CalculatorResult } from './CalculatorResult';
import { calculatorColors as colors } from './theme';

type Tab = 'calculator' | 'info';

type ScrollViewRef = ComponentRef<typeof ScrollView>;
/** ScrollView has getInnerViewRef on iOS, Android and the web, but React Native's typings omit it. */
type ScrollViewWithInnerRef = ScrollViewRef & { getInnerViewRef(): ViewRef | null };

/** One calculator: its inputs and result on one tab, its formula and references on the other. */
export function CalculatorScreen({ config }: { config: CalculatorConfig }) {
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollViewRef>(null);
  const fieldViews = useRef(new Map<string, ViewRef>());
  const resultView = useRef<ViewRef>(null);

  const { addRecent } = useRecents();
  useEffect(() => {
    addRecent(config.id);
  }, [addRecent, config.id]);

  const { preferredUnits, setPreferredUnit } = useUnitPreferences();
  const [tab, setTab] = useState<Tab>('calculator');
  const [values, setValues] = useState<CalculatorValues>(() => initialValues(config, preferredUnits));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [result, setResult] = useState<CalculationResult | null>(null);

  /** Scrolls so the given view sits near the top of the screen. */
  const scrollTo = useCallback((view: ViewRef | null | undefined) => {
    const content = (scrollRef.current as ScrollViewWithInnerRef | null)?.getInnerViewRef();
    if (!view || !content) return;
    try {
      view.measureLayout(content, (_x, y) => {
        scrollRef.current?.scrollTo({ y: Math.max(0, y - 16), animated: true });
      });
    } catch {
      // Measuring is best effort; the inline messages still show what went wrong.
    }
  }, []);

  const handleChange = (key: string, value: string | boolean) => {
    const unitField = config.fields.find(field => field.units && unitKey(field.id) === key);
    if (unitField?.units && typeof value === 'string') {
      setValues(prev => withUnit(config, prev, unitField.id, value));
      // A unit chosen here becomes the default for the same kind of value everywhere.
      setPreferredUnit(unitSetKey(unitField.units), value);
    } else {
      setValues(prev => ({ ...prev, [key]: value }));
    }
    const fieldId = unitField ? unitField.id : key;
    // A result shown next to edited inputs would be out of date.
    setResult(null);
    setFormError(null);
    setErrors(prev => {
      if (!(fieldId in prev)) return prev;
      const next = { ...prev };
      delete next[fieldId];
      return next;
    });
  };

  const handleSubmit = () => {
    Keyboard.dismiss();
    const outcome = runCalculator(config, values);
    if (outcome.ok) {
      setErrors({});
      setFormError(null);
      setResult(outcome.result);
      AccessibilityInfo.announceForAccessibility(
        `Result: ${formatResult(outcome.result.result)} ${outcome.result.resultUnit ?? config.resultUnit}`.trim(),
      );
      // Wait a frame for the result card to lay out before scrolling to it.
      requestAnimationFrame(() => scrollTo(resultView.current));
      return;
    }

    setResult(null);
    setErrors(outcome.fieldErrors);
    const firstErrorField = config.fields.find(field => outcome.fieldErrors[field.id]);
    setFormError(outcome.formError ?? (firstErrorField ? 'Please correct the highlighted fields.' : null));
    if (firstErrorField) {
      scrollTo(fieldViews.current.get(firstErrorField.id));
    }
  };

  const handleReset = () => {
    setValues(initialValues(config, preferredUnits));
    setErrors({});
    setFormError(null);
    setResult(null);
  };

  const registerField = useCallback((fieldId: string, view: ViewRef | null) => {
    if (view) fieldViews.current.set(fieldId, view);
    else fieldViews.current.delete(fieldId);
  }, []);

  return (
    <View style={styles.screen}>
      <Head>
        <title>{`${config.name} | CalDoc`}</title>
        <meta name="description" content={config.description} />
      </Head>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
        // On the web any scroll (including the browser bringing a tapped field into view) would
        // blur the focused input, so only dismiss the keyboard on drag in the native apps.
        keyboardDismissMode={Platform.OS === 'web' ? 'none' : 'on-drag'}
        automaticallyAdjustKeyboardInsets
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <Link href={`/browse/${config.category}`} style={styles.specialty}>
              {categoryName(config.category)}
            </Link>
            <View style={styles.titleRow}>
              <Text testID="calculator-title" style={styles.title} accessibilityRole="header">{config.name}</Text>
              <FavoriteButton id={config.id} name={config.name} />
            </View>
            <Text style={styles.description}>{config.description}</Text>
          </View>

          <View style={styles.tabs} accessibilityRole="tablist">
            {(['calculator', 'info'] as const).map(key => (
              <Pressable
                key={key}
                testID={`tab-${key}`}
                accessibilityRole="tab"
                accessibilityState={{ selected: tab === key }}
                onPress={() => setTab(key)}
                style={[styles.tab, tab === key && styles.tabActive]}
              >
                <Text style={[styles.tabText, tab === key && styles.tabTextActive]}>
                  {key === 'calculator' ? 'Calculator' : 'Info'}
                </Text>
              </Pressable>
            ))}
          </View>

          {tab === 'calculator' ? (
            <>
              <CalculatorForm
                fields={config.fields}
                values={values}
                errors={errors}
                formError={formError}
                onChange={handleChange}
                onSubmit={handleSubmit}
                onReset={handleReset}
                fieldRef={registerField}
              />
              {result && (
                <View ref={resultView}>
                  <CalculatorResult
                    result={result.result}
                    headline={result.headline}
                    interpretation={result.interpretation}
                    resultUnit={result.resultUnit ?? config.resultUnit}
                    status={result.status}
                  />
                </View>
              )}
            </>
          ) : (
            <View style={styles.info}>
              {config.formula ? (
                <View style={styles.infoSection}>
                  <Text style={styles.infoTitle} accessibilityRole="header">Formula</Text>
                  <Text style={styles.formula} selectable>{config.formula}</Text>
                </View>
              ) : null}
              {config.references && config.references.length > 0 ? (
                <View style={styles.infoSection}>
                  <Text style={styles.infoTitle} accessibilityRole="header">References</Text>
                  {config.references.map((reference, index) => (
                    <Text key={index} style={styles.reference} selectable>
                      • {reference}
                    </Text>
                  ))}
                </View>
              ) : null}
              {!config.formula && !config.references?.length ? (
                <Text style={styles.reference}>No further information for this calculator.</Text>
              ) : null}
            </View>
          )}

          {ACCOUNTS_AND_FEEDBACK ? (
            <Link
              href={{ pathname: '/feedback', params: { calculator: config.id, kind: 'problem' } }}
              testID="report-problem"
              style={styles.report}
            >
              Report a problem with this calculator
            </Link>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    paddingHorizontal: 16,
  },
  header: {
    paddingTop: 20,
    paddingBottom: 16,
  },
  specialty: {
    alignSelf: 'flex-start',
    fontSize: 12,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.primary,
    fontFamily: 'DMSans_600SemiBold',
    marginBottom: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 6,
  },
  title: {
    flex: 1,
    fontSize: 26,
    lineHeight: 32,
    color: colors.text,
    fontFamily: 'DMSans_700Bold',
  },
  report: {
    alignSelf: 'flex-start',
    marginTop: 8,
    marginBottom: 8,
    paddingVertical: 8,
    fontSize: 14,
    color: colors.textMuted,
    fontFamily: 'DMSans_500Medium',
    textDecorationLine: 'underline',
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.textMuted,
    fontFamily: 'DMSans_400Regular',
  },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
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
  info: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 20,
    marginVertical: 16,
  },
  infoSection: {
    marginBottom: 20,
  },
  infoTitle: {
    fontSize: 17,
    color: colors.text,
    fontFamily: 'DMSans_600SemiBold',
    marginBottom: 10,
  },
  formula: {
    fontSize: 15,
    lineHeight: 22,
    color: '#333333',
    backgroundColor: '#F5F5F5',
    padding: 14,
    borderRadius: 8,
    fontFamily: 'DMSans_400Regular',
  },
  reference: {
    fontSize: 14,
    lineHeight: 20,
    color: '#555555',
    marginBottom: 8,
    fontFamily: 'DMSans_400Regular',
  },
});
