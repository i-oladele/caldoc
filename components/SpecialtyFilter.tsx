import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import type { Category } from '@/calculators/types';
import { isHovered } from '@/components/ui';
import { optionProps } from '@/components/ui/webProps';
import { themedStyles } from '@/context/ThemeContext';
import { categoryName } from '@/data/calculations';
import { SPECIALTIES } from '@/utils/search';

/** From this width every specialty is shown at once; below it the row scrolls sideways, to save height. */
const WRAP_WIDTH = 600;

/** Specialty chips; "All" clears the filter. */
export function SpecialtyFilter({
  selected,
  onSelect,
}: {
  selected: Category | null;
  onSelect: (category: Category | null) => void;
}) {
  const styles = useStyles();
  const wrap = useWindowDimensions().width >= WRAP_WIDTH;
  const chips: { key: Category | null; label: string }[] = [
    { key: null, label: 'All' },
    ...SPECIALTIES.map(key => ({ key, label: categoryName(key) })),
  ];
  const items = chips.map(chip => {
    const active = chip.key === selected;
    return (
      <Pressable
        key={chip.key ?? 'all'}
        testID={`specialty-${chip.key ?? 'all'}`}
        accessibilityRole="radio"
        accessibilityState={{ checked: active }}
        {...optionProps('radio', active, active)}
        onPress={() => onSelect(chip.key)}
        style={state => [
          styles.chip,
          wrap && styles.chipCompact,
          isHovered(state) && !active && styles.chipHover,
          active && styles.chipActive,
        ]}
      >
        <Text style={[styles.chipText, active && styles.chipTextActive]}>{chip.label}</Text>
      </Pressable>
    );
  });

  if (wrap) {
    return (
      <View style={[styles.content, styles.wrap]} accessibilityRole="radiogroup" accessibilityLabel="Filter by specialty">
        {items}
      </View>
    );
  }
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.filter}
      contentContainerStyle={styles.content}
      accessibilityRole="radiogroup"
      accessibilityLabel="Filter by specialty"
      keyboardShouldPersistTaps="handled"
    >
      {items}
    </ScrollView>
  );
}

const useStyles = themedStyles(colors =>
  StyleSheet.create({
    filter: {
      flexGrow: 0,
      flexShrink: 0,
    },
    content: {
      gap: 8,
      paddingVertical: 4,
    },
    chip: {
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: 16,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    wrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    chipCompact: {
      minHeight: 36,
      paddingHorizontal: 14,
    },
    chipHover: {
      backgroundColor: colors.subtle,
    },
    chipActive: {
      backgroundColor: colors.primaryFill,
      borderColor: colors.primary,
    },
    chipText: {
      fontSize: 14,
      color: colors.textSecondary,
      fontFamily: 'DMSans_500Medium',
    },
    chipTextActive: {
      color: colors.onFill,
    },
  }),
);
