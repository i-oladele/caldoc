import { Pressable, StyleSheet } from 'react-native';

import { BookmarkSimpleIcon } from '@/components/icons';
import { colors } from '@/constants/colors';
import { useFavorites } from '@/context/FavoritesContext';

interface FavoriteButtonProps {
  id: string;
  name: string;
}

/** Bookmark toggle used in the calculator lists and on the calculator screen. */
export function FavoriteButton({ id, name }: FavoriteButtonProps) {
  const { toggleFavorite, isFavorite } = useFavorites();
  const saved = isFavorite(id);

  return (
    <Pressable
      testID={`favorite-${id}`}
      onPress={() => toggleFavorite(id)}
      accessibilityRole="button"
      accessibilityLabel={saved ? `Remove ${name} from favorites` : `Add ${name} to favorites`}
      accessibilityState={{ selected: saved }}
      hitSlop={8}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <BookmarkSimpleIcon size={24} color={colors.primary} weight={saved ? 'fill' : 'regular'} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    padding: 4,
  },
  pressed: {
    opacity: 0.6,
  },
});
