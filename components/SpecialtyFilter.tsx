import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import type { Category } from '@/calculators/types';
import { colors } from '@/constants/colors';
import { isHovered } from '@/components/ui';
import { categoryName } from '@/data/calculations';
import { SPECIALTIES } from '@/utils/search';

/** A row of specialty chips; "All" clears the filter. */
export function SpecialtyFilter({
  selected,
  onSelect,
}: {
  selected: Category | null;
  onSelect: (category: Category | null) => void;
}) {
  const chips: { key: Category | null; label: string }[] = [
    { key: null, label: 'All' },
    ...SPECIALTIES.map(key => ({ key, label: categoryName(key) })),
  ];
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.filter}
      contentContainerStyle={styles.content}
      accessibilityRole="tablist"
      accessibilityLabel="Filter by specialty"
      keyboardShouldPersistTaps="handled"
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
            style={state => [styles.chip, isHovered(state) && !active && styles.chipHover, active && styles.chipActive]}
          >
            <Text style={[styles.chipText, active && styles.chipTextActive]}>{chip.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  filter: {
    flexGrow: 0,
    flexShrink: 0,
  },
  content: {
    gap: 8,
    paddingVertical: 4,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipHover: {
    backgroundColor: colors.subtle,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontFamily: 'DMSans_500Medium',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
});
