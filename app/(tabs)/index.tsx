import { Link } from 'expo-router';
import { useMemo, useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Logo from '@/assets/svg/logo.svg';
import type { Category } from '@/calculators/types';
import { CalculatorList } from '@/components/CalculatorList';
import { SearchField } from '@/components/SearchField';
import { DONATE_URL } from '@/constants/links';
import { CALCULATIONS, categoryName } from '@/data/calculations';
import { searchCalculations } from '@/utils/search';

/** Specialties that have calculators, in alphabetical order of their names. */
const SPECIALTIES = [...new Set(CALCULATIONS.map(calc => calc.category))].sort((a, b) =>
  categoryName(a).localeCompare(categoryName(b)),
);

function SpecialtyFilter({ selected, onSelect }: { selected: Category | null; onSelect: (category: Category | null) => void }) {
  const chips: { key: Category | null; label: string }[] = [
    { key: null, label: 'All' },
    ...SPECIALTIES.map(key => ({ key, label: categoryName(key) })),
  ];
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.filter}
      contentContainerStyle={styles.filterContent}
      accessibilityRole="tablist"
      accessibilityLabel="Specialty"
    >
      {chips.map(chip => {
        const active = chip.key === selected;
        return (
          <Pressable
            key={chip.key ?? 'all'}
            testID={`specialty-${chip.key ?? 'all'}`}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(chip.key)}
            style={[styles.chip, active && styles.chipActive]}
          >
            <Text style={[styles.chipText, active && styles.chipTextActive]}>{chip.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [specialty, setSpecialty] = useState<Category | null>(null);

  const calculations = useMemo(
    () => searchCalculations(specialty ? CALCULATIONS.filter(calc => calc.category === specialty) : CALCULATIONS, query),
    [specialty, query],
  );

  // Donations link out from the website only.
  const donateUrl = Platform.OS === 'web' ? DONATE_URL : null;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <Logo width={32} height={32} />
            <Text style={styles.title} accessibilityRole="header">Caldoc</Text>
          </View>
          <View style={styles.actions}>
            <Link href="/about" asChild>
              <Pressable testID="about-link" accessibilityRole="link" style={styles.aboutButton}>
                <Text style={styles.aboutButtonText}>About</Text>
              </Pressable>
            </Link>
            {donateUrl ? (
              <Pressable
                testID="donate-button"
                accessibilityRole="link"
                onPress={() => Linking.openURL(donateUrl)}
                style={styles.donateButton}
              >
                <Text style={styles.donateButtonText}>Donate</Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        <SearchField value={query} onChangeText={setQuery} />
        <SpecialtyFilter selected={specialty} onSelect={setSpecialty} />

        <CalculatorList
          calculations={calculations}
          emptyText={specialty ? `No ${categoryName(specialty).toLowerCase()} calculators match your search.` : 'No calculators match your search.'}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    paddingHorizontal: 20,
  },
  header: {
    paddingTop: 16,
    paddingBottom: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontSize: 28,
    fontFamily: 'DMSans_700Bold',
    color: '#000000',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  aboutButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
  },
  aboutButtonText: {
    color: '#3D50B5',
    fontSize: 14,
    fontFamily: 'DMSans_600SemiBold',
  },
  donateButton: {
    backgroundColor: '#3D50B5',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
  },
  donateButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: 'DMSans_600SemiBold',
  },
  filter: {
    flexGrow: 0,
    // Keep the row at full height; the list below takes the remaining space.
    flexShrink: 0,
    marginHorizontal: -20,
    marginBottom: 12,
  },
  filterContent: {
    paddingHorizontal: 20,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#FFFFFF',
  },
  chipActive: {
    backgroundColor: '#3D50B5',
    borderColor: '#3D50B5',
  },
  chipText: {
    fontSize: 14,
    color: '#4A4A4A',
    fontFamily: 'DMSans_500Medium',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
});
