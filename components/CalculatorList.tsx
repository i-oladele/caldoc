import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FavoriteButton } from '@/components/FavoriteButton';
import { themedStyles } from '@/context/ThemeContext';
import { isHovered } from '@/components/ui';
import { type Calculation, categoryName } from '@/data/calculations';

function CalculatorRow({ item, showSpecialty }: { item: Calculation; showSpecialty: boolean }) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      {/* Link's asChild merge drops function styles, so the pressed state is applied to the content. */}
      <Link href={{ pathname: '/calculator/[id]', params: { id: item.id } }} asChild>
        <Pressable testID={`calculator-link-${item.id}`} accessibilityRole="link" style={styles.rowLink}>
          {state => (
            <View style={(state.pressed || isHovered(state)) && styles.pressed}>
              <Text style={styles.name}>{item.name}</Text>
              {showSpecialty ? <Text style={styles.specialty}>{categoryName(item.category)}</Text> : null}
              <Text style={styles.description} numberOfLines={2}>
                {item.description}
              </Text>
            </View>
          )}
        </Pressable>
      </Link>
      <FavoriteButton id={item.id} name={item.name} />
    </View>
  );
}

/** Calculators as rows with a bookmark button; not virtualised, so it can sit inside any page. */
export function CalculatorList({
  calculations,
  emptyText,
  showSpecialty = true,
  testID,
}: {
  calculations: readonly Calculation[];
  emptyText: string;
  showSpecialty?: boolean;
  testID?: string;
}) {
  const styles = useStyles();
  if (calculations.length === 0) {
    return <Text style={styles.empty}>{emptyText}</Text>;
  }
  return (
    <View testID={testID} style={styles.list}>
      {calculations.map(item => (
        <CalculatorRow key={item.id} item={item} showSpecialty={showSpecialty} />
      ))}
    </View>
  );
}

/** A compact link to a calculator, for favourites, recent and popular shortcuts. */
export function CalculatorChip({ item, testID }: { item: Calculation; testID: string }) {
  const styles = useStyles();
  return (
    <Link href={{ pathname: '/calculator/[id]', params: { id: item.id } }} asChild>
      <Pressable testID={testID} accessibilityRole="link" style={styles.chipOuter}>
        {state => (
          <View style={[styles.chip, (state.pressed || isHovered(state)) && styles.chipHover]}>
            <Text style={styles.chipText} numberOfLines={1}>
              {item.name}
            </Text>
          </View>
        )}
      </Pressable>
    </Link>
  );
}

const useStyles = themedStyles(colors =>
  StyleSheet.create({
    list: {
      gap: 10,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      paddingVertical: 14,
      paddingLeft: 16,
      paddingRight: 6,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
    },
    rowLink: {
      flex: 1,
      marginRight: 6,
    },
    pressed: {
      opacity: 0.7,
    },
    name: {
      fontSize: 17,
      fontFamily: 'DMSans_600SemiBold',
      color: colors.primary,
    },
    specialty: {
      fontSize: 12,
      letterSpacing: 0.4,
      textTransform: 'uppercase',
      color: colors.textMuted,
      fontFamily: 'DMSans_600SemiBold',
      marginTop: 2,
    },
    description: {
      fontSize: 14,
      lineHeight: 20,
      fontFamily: 'DMSans_400Regular',
      color: colors.textMuted,
      marginTop: 4,
    },
    empty: {
      textAlign: 'center',
      color: colors.textMuted,
      marginTop: 24,
      fontSize: 16,
      lineHeight: 24,
      fontFamily: 'DMSans_500Medium',
    },
    chipOuter: {
      maxWidth: '100%',
    },
    chip: {
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: 16,
      borderRadius: 22,
      backgroundColor: colors.subtle,
      maxWidth: '100%',
    },
    chipHover: {
      backgroundColor: colors.primaryTint,
    },
    chipText: {
      fontSize: 14,
      color: colors.text,
      fontFamily: 'DMSans_500Medium',
    },
  }),
);
