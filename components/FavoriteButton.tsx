import { Pressable, StyleSheet } from 'react-native';

import Bookmark from '@/assets/svg/Bookmark.svg';
import BookmarkFilled from '@/assets/svg/Bookmark_filled.svg';
import { useFavorites } from '@/context/FavoritesContext';

interface FavoriteButtonProps {
  id: string;
  name: string;
}

/** Bookmark toggle used in the calculator lists and the calculator screen header. */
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
      {saved ? (
        <BookmarkFilled width={24} height={24} color="#3D50B5" />
      ) : (
        <Bookmark width={24} height={24} color="#3D50B5" />
      )}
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
