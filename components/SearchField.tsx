import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, type TextStyle } from 'react-native';

import { MagnifyingGlassIcon, XIcon } from '@/components/icons';
import { colors } from '@/constants/colors';

const WEB_NO_OUTLINE = { outlineWidth: 0, outlineStyle: 'none' } as unknown as TextStyle;

interface SearchFieldProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  /** Called when the user presses Enter (or Search on a phone keyboard). */
  onSubmit?: () => void;
  autoFocus?: boolean;
}

/** A grey search box with the magnifying glass on the right, and a clear button once there is text. */
export function SearchField({
  value,
  onChangeText,
  placeholder = 'Search calculators',
  onSubmit,
  autoFocus = false,
}: SearchFieldProps) {
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);

  // Browsers ignore autofocus after the page has loaded, so focus the field directly (after the
  // tap that brought the user here has finished).
  useEffect(() => {
    if (!autoFocus) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(timer);
  }, [autoFocus]);

  return (
    <Pressable
      onPress={() => inputRef.current?.focus()}
      accessible={false}
      style={[styles.container, focused && styles.containerFocused]}
    >
      <TextInput
        ref={inputRef}
        testID="search-input"
        style={[styles.input, Platform.OS === 'web' && WEB_NO_OUTLINE]}
        placeholder={placeholder}
        accessibilityLabel={placeholder}
        accessibilityRole="search"
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        placeholderTextColor={colors.placeholder}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
      />
      {value ? (
        <Pressable
          testID="search-clear"
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          onPress={() => {
            onChangeText('');
            inputRef.current?.focus();
          }}
          hitSlop={10}
        >
          <XIcon size={18} color="#7C7C7C" />
        </Pressable>
      ) : !focused ? (
        <MagnifyingGlassIcon size={22} color="#7C7C7C" />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.subtle,
    marginVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    height: 50,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  containerFocused: {
    backgroundColor: colors.surface,
    borderColor: colors.primary,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    color: colors.text,
    fontFamily: 'DMSans_400Regular',
  },
});
