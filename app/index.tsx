import { Link, router } from 'expo-router';
import Head from 'expo-router/head';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { getCalculator } from '@/calculators';
import type { Category } from '@/calculators/types';
import { CalculatorChip, CalculatorList } from '@/components/CalculatorList';
import { SearchField } from '@/components/SearchField';
import { SpecialtyFilter } from '@/components/SpecialtyFilter';
import { SectionTitle } from '@/components/ui';
import { colors } from '@/constants/colors';
import { ACCOUNTS_AND_FEEDBACK } from '@/constants/features';
import { useAuth } from '@/context/AuthContext';
import { useFavorites } from '@/context/FavoritesContext';
import { useNewSearch } from '@/context/NewSearchContext';
import { useRecents } from '@/context/RecentsContext';
import { type Calculation, CALCULATIONS, categoryName } from '@/data/calculations';
import { POPULAR, searchCalculations } from '@/utils/search';

const toCalculations = (ids: readonly string[]): Calculation[] =>
  ids.map(id => CALCULATIONS.find(calc => calc.id === id)).filter((calc): calc is Calculation => calc !== undefined);

function ChipSection({ title, items, prefix, more }: { title: string; items: Calculation[]; prefix: string; more?: { href: string; label: string } }) {
  if (items.length === 0) return null;
  return (
    <View testID={`${prefix}-section`}>
      <SectionTitle>{title}</SectionTitle>
      <View style={styles.chips}>
        {items.map(item => (
          <CalculatorChip key={item.id} item={item} testID={`${prefix}-${item.id}`} />
        ))}
      </View>
      {more ? (
        <Link href={more.href} style={styles.more}>
          {more.label}
        </Link>
      ) : null}
    </View>
  );
}

/** Quick ways in before anything is searched: the user's specialty, favourites, recent and common calculators. */
function Shortcuts() {
  const { user } = useAuth();
  const { favorites } = useFavorites();
  const { recents } = useRecents();
  const specialty = user?.profile.specialty ?? null;

  return (
    <View>
      {specialty ? (
        <ChipSection
          title={`Your specialty: ${categoryName(specialty)}`}
          items={CALCULATIONS.filter(calc => calc.category === specialty)}
          prefix="your-specialty"
        />
      ) : null}
      <ChipSection
        title="Favourites"
        items={toCalculations(favorites).slice(0, 8)}
        prefix="home-favorite"
        more={favorites.length > 8 ? { href: '/favorites', label: `All ${favorites.length} favourites` } : undefined}
      />
      <ChipSection title="Recently used" items={toCalculations(recents).slice(0, 6)} prefix="home-recent" />
      <ChipSection title="Commonly used" items={toCalculations(POPULAR)} prefix="home-popular" />

      <View style={styles.footerLinks}>
        <Link href="/browse" testID="browse-all-link" style={styles.more}>
          Browse all {CALCULATIONS.length} calculators
        </Link>
        {ACCOUNTS_AND_FEEDBACK ? (
          <Link href={{ pathname: '/feedback', params: { kind: 'idea' } }} testID="suggest-link" style={styles.more}>
            Missing a calculator? Suggest one
          </Link>
        ) : null}
      </View>
    </View>
  );
}

export default function HomeScreen() {
  // "New search" in the sidebar starts the search afresh (a new key clears it) and focuses it.
  const { searchId } = useNewSearch();
  return <HomeSearch key={searchId} autoFocus={searchId > 0} />;
}

function HomeSearch({ autoFocus }: { autoFocus: boolean }) {
  const { height } = useWindowDimensions();
  const [query, setQuery] = useState('');
  const [specialty, setSpecialty] = useState<Category | null>(null);
  const searching = query.trim() !== '' || specialty !== null;

  const results = useMemo(
    () => searchCalculations(specialty ? CALCULATIONS.filter(calc => calc.category === specialty) : CALCULATIONS, query),
    [specialty, query],
  );

  // Enter opens the best match.
  const openTopResult = () => {
    if (query.trim() && results[0] && getCalculator(results[0].id)) {
      router.push({ pathname: '/calculator/[id]', params: { id: results[0].id } });
    }
  };

  const resultLabel = `${results.length} ${results.length === 1 ? 'calculator' : 'calculators'}` +
    (specialty ? ` in ${categoryName(specialty).toLowerCase()}` : '');

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Head>
        <title>CalDoc: clinical calculators</title>
        <meta name="description" content={`${CALCULATIONS.length} clinical calculators for healthcare professionals, with formulas and references.`} />
      </Head>
      <View style={styles.column}>
        {/* The search sits higher once results are showing, so they fit on screen. */}
        <View style={[styles.hero, { paddingTop: searching ? 8 : Math.min(140, Math.max(24, height * 0.1)) }]}>
          <Text style={styles.title} accessibilityRole="header">
            Find a calculator
          </Text>
          {!searching ? (
            <Text style={styles.subtitle}>
              {CALCULATIONS.length} clinical calculators, each with its formula and references.
            </Text>
          ) : null}
        </View>

        <SearchField
          value={query}
          onChangeText={setQuery}
          onSubmit={openTopResult}
          autoFocus={autoFocus}
        />
        <SpecialtyFilter selected={specialty} onSelect={setSpecialty} />

        {searching ? (
          <View style={styles.results}>
            <Text testID="result-count" style={styles.count} accessibilityLiveRegion="polite">
              {resultLabel}
            </Text>
            <CalculatorList
              testID="search-results"
              calculations={results}
              showSpecialty={specialty === null}
              emptyText={`No calculators match “${query.trim()}”. Try another word${ACCOUNTS_AND_FEEDBACK ? ', or suggest a calculator from the Feedback page' : ''}.`}
            />
          </View>
        ) : (
          <Shortcuts />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 48,
  },
  column: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  hero: {
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 32,
    lineHeight: 40,
    color: colors.text,
    fontFamily: 'DMSans_700Bold',
    textAlign: 'center',
  },
  subtitle: {
    marginTop: 6,
    fontSize: 16,
    lineHeight: 24,
    color: colors.textMuted,
    fontFamily: 'DMSans_400Regular',
    textAlign: 'center',
  },
  results: {
    marginTop: 16,
  },
  count: {
    fontSize: 14,
    color: colors.textMuted,
    fontFamily: 'DMSans_500Medium',
    marginBottom: 10,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  more: {
    marginTop: 12,
    fontSize: 15,
    color: colors.primary,
    fontFamily: 'DMSans_600SemiBold',
  },
  footerLinks: {
    marginTop: 20,
    gap: 4,
  },
});
