import { Pressable, StyleSheet } from 'react-native';

import { BookmarkSimpleIcon } from '@/components/icons';
import { themedStyles, useColors } from '@/context/ThemeContext';
import { useFavorites } from '@/context/FavoritesContext';

interface FavoriteButtonProps {
  id: string;
  name: string;
}

/** Bookmark toggle used in the calculator lists and on the calculator screen. */
export function FavoriteButton({ id, name }: FavoriteButtonProps) {
  const styles = useStyles();
  const colors = useColors();
  const { toggleFavorite, isFavorite } = useFavorites();
  const saved = isFavorite(id);

  return (
    <Pressable
      testID={`favorite-${id}`}
      onPress={() => toggleFavorite(id)}
      accessibilityRole="button"
      accessibilityLabel={saved ? `Remove ${name} from favourites` : `Add ${name} to favourites`}
      accessibilityState={{ selected: saved }}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <BookmarkSimpleIcon size={24} color={colors.primary} weight={saved ? 'fill' : 'regular'} />
    </Pressable>
  );
}

const useStyles = themedStyles(colors =>
  StyleSheet.create({
    button: {
      padding: 10,
    },
    pressed: {
      opacity: 0.6,
    },
  }),
);
