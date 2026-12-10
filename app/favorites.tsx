import Head from 'expo-router/head';

import { CalculatorList } from '@/components/CalculatorList';
import { Page } from '@/components/ui';
import { useFavorites } from '@/context/FavoritesContext';
import { CALCULATIONS } from '@/data/calculations';

export default function FavoritesScreen() {
  const { favorites } = useFavorites();
  // In the order they were saved.
  const saved = favorites.map(id => CALCULATIONS.find(calc => calc.id === id)).filter(calc => calc !== undefined);

  return (
    <Page title="Favourites" subtitle="Calculators you have bookmarked. Sign in to keep them on all your devices.">
      <Head>
        <title>Favourites | CalDoc</title>
      </Head>
      <CalculatorList
        calculations={saved}
        emptyText="No favourites yet. Tap the bookmark on a calculator to save it here."
      />
    </Page>
  );
}
