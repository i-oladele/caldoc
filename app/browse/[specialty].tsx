import { Link, useLocalSearchParams } from 'expo-router';
import Head from 'expo-router/head';
import { StyleSheet } from 'react-native';

import { CATEGORIES, type Category } from '@/calculators/types';
import { CalculatorList } from '@/components/CalculatorList';
import { NotFound } from '@/components/NotFound';
import { Page } from '@/components/ui';
import { themedStyles } from '@/context/ThemeContext';
import { CALCULATIONS, categoryName } from '@/data/calculations';
import { searchCalculations } from '@/utils/search';

const isCategory = (value: unknown): value is Category =>
  typeof value === 'string' && Object.prototype.hasOwnProperty.call(CATEGORIES, value);

export default function SpecialtyScreen() {
  const styles = useStyles();
  const { specialty } = useLocalSearchParams<{ specialty: string }>();
  if (!isCategory(specialty)) {
    return <NotFound title="Specialty not found" message="There is no specialty at this address." />;
  }
  const calculations = searchCalculations(CALCULATIONS.filter(calc => calc.category === specialty), '');
  const name = categoryName(specialty);

  return (
    <Page
      testID={`specialty-page-${specialty}`}
      title={name}
      subtitle={`${calculations.length} ${calculations.length === 1 ? 'calculator' : 'calculators'}`}
    >
      <Head>
        <title>{`${name} calculators | CalDoc`}</title>
      </Head>
      <CalculatorList calculations={calculations} showSpecialty={false} emptyText="No calculators in this specialty yet." />
      <Link href="/browse" style={styles.back}>
        All specialties
      </Link>
    </Page>
  );
}

const useStyles = themedStyles(colors =>
  StyleSheet.create({
    back: {
      marginTop: 12,
      paddingVertical: 12,
      fontSize: 15,
      color: colors.primary,
      fontFamily: 'DMSans_600SemiBold',
    },
  }),
);
