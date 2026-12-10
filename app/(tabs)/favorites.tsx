import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CalculatorList } from '@/components/CalculatorList';
import { SearchField } from '@/components/SearchField';
import { useFavorites } from '@/context/FavoritesContext';
import { CALCULATIONS } from '@/data/calculations';
import { searchCalculations } from '@/utils/search';

export default function FavoritesScreen() {
  const insets = useSafeAreaInsets();
  const { favorites } = useFavorites();
  const [query, setQuery] = useState('');

  const saved = CALCULATIONS.filter(calc => favorites.includes(calc.id));
  const calculations = searchCalculations(saved, query);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title} accessibilityRole="header">Favorites</Text>
        </View>

        {saved.length > 0 && <SearchField value={query} onChangeText={setQuery} placeholder="Search favorites" />}

        <CalculatorList
          calculations={calculations}
          emptyText={
            saved.length === 0
              ? 'No favorites yet. Tap the bookmark on a calculator to save it here.'
              : 'No favorites match your search.'
          }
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
    minHeight: 48,
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontFamily: 'DMSans_700Bold',
    color: '#000000',
  },
});
