import { Link } from 'expo-router';
import Head from 'expo-router/head';
import { StyleSheet, View } from 'react-native';

import { CalculatorList } from '@/components/CalculatorList';
import { Page, SectionTitle } from '@/components/ui';
import { colors } from '@/constants/colors';
import { CALCULATIONS, categoryName } from '@/data/calculations';
import { searchCalculations, SPECIALTIES } from '@/utils/search';

export default function BrowseScreen() {
  return (
    <Page title="All calculators" subtitle={`${CALCULATIONS.length} calculators in ${SPECIALTIES.length} specialties.`}>
      <Head>
        <title>All calculators | CalDoc</title>
      </Head>
      {SPECIALTIES.map(specialty => (
        <View key={specialty} testID={`browse-section-${specialty}`} style={styles.section}>
          <Link href={`/browse/${specialty}`} testID={`browse-heading-${specialty}`} style={styles.heading}>
            <SectionTitle>{categoryName(specialty)}</SectionTitle>
          </Link>
          <CalculatorList
            calculations={searchCalculations(CALCULATIONS.filter(calc => calc.category === specialty), '')}
            showSpecialty={false}
            emptyText=""
          />
        </View>
      ))}
    </Page>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 8,
  },
  heading: {
    color: colors.textMuted,
  },
});
