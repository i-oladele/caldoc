import { Link } from 'expo-router';
import { FlatList, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { FavoriteButton } from '@/components/FavoriteButton';
import type { Calculation } from '@/data/calculations';

interface CalculatorListProps {
  calculations: Calculation[];
  emptyText: string;
}

function CalculatorRow({ item }: { item: Calculation }) {
  return (
    <View style={styles.row}>
      {/* Link's asChild merge drops function styles, so the pressed state is applied to the content. */}
      <Link href={{ pathname: '/calculator/[id]', params: { id: item.id } }} asChild>
        <Pressable testID={`calculator-link-${item.id}`} style={styles.rowLink}>
          {({ pressed }) => (
            <View style={pressed && styles.pressed}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.description}>{item.description}</Text>
            </View>
          )}
        </Pressable>
      </Link>
      <FavoriteButton id={item.id} name={item.name} />
    </View>
  );
}

export function CalculatorList({ calculations, emptyText }: CalculatorListProps) {
  return (
    <FlatList
      data={calculations}
      renderItem={({ item }) => <CalculatorRow item={item} />}
      keyExtractor={item => item.id}
      contentContainerStyle={styles.list}
      keyboardShouldPersistTaps="handled"
      // On the web any scroll (including the browser bringing a tapped field into view) would
      // blur the focused input, so only dismiss the keyboard on drag in the native apps.
      keyboardDismissMode={Platform.OS === 'web' ? 'none' : 'on-drag'}
      ListEmptyComponent={<Text style={styles.empty}>{emptyText}</Text>}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    paddingBottom: 32,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    paddingLeft: 16,
    paddingRight: 12,
    borderRadius: 8,
    marginBottom: 12,
    marginHorizontal: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  rowLink: {
    flex: 1,
    marginRight: 12,
  },
  pressed: {
    opacity: 0.7,
  },
  name: {
    fontSize: 17,
    fontFamily: 'DMSans_600SemiBold',
    color: '#3D50B5',
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'DMSans_400Regular',
    color: '#5F5F5F',
  },
  empty: {
    textAlign: 'center',
    color: '#666666',
    marginTop: 32,
    fontSize: 16,
    fontFamily: 'DMSans_500Medium',
  },
});
