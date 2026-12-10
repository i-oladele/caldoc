import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Logo from '@/assets/svg/logo.svg';
import { CalculatorList } from '@/components/CalculatorList';
import { SearchField } from '@/components/SearchField';
import { CALCULATIONS } from '@/data/calculations';
import { searchCalculations } from '@/utils/search';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const calculations = searchCalculations(CALCULATIONS, query);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <Logo width={32} height={32} />
            <Text style={styles.title} accessibilityRole="header">Caldoc</Text>
          </View>
          <Pressable style={styles.donateButton} accessibilityRole="button">
            <Text style={styles.donateButtonText}>Donate</Text>
          </Pressable>
        </View>

        <SearchField value={query} onChangeText={setQuery} />

        <CalculatorList calculations={calculations} emptyText="No calculators match your search." />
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
});
