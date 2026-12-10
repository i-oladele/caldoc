import { type ComponentRef, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, type TextStyle } from 'react-native';

import Search from '@/assets/svg/Search.svg';
import { colors } from '@/constants/colors';

const WEB_NO_OUTLINE = { outlineWidth: 0, outlineStyle: 'none' } as unknown as TextStyle;

interface SearchFieldProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  /** Called when the user presses Enter (or Search on a phone keyboard). */
  onSubmit?: () => void;
  /** The prominent version used on the home screen. */
  large?: boolean;
  autoFocus?: boolean;
}

export function SearchField({
  value,
  onChangeText,
  placeholder = 'Search calculators',
  onSubmit,
  large = false,
  autoFocus = false,
}: SearchFieldProps) {
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      onPress={() => inputRef.current?.focus()}
      accessible={false}
      style={[styles.container, large && styles.containerLarge, focused && styles.containerFocused]}
    >
      <Search width={large ? 24 : 22} height={large ? 24 : 22} stroke={focused ? colors.primary : '#7C7C7C'} />
      <TextInput
        ref={inputRef}
        testID="search-input"
        style={[styles.input, large && styles.inputLarge, Platform.OS === 'web' && WEB_NO_OUTLINE]}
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
        autoFocus={autoFocus}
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
          hitSlop={8}
          style={styles.clear}
        >
          <Text style={styles.clearText}>×</Text>
        </Pressable>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.subtle,
    marginVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    height: 50,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  containerLarge: {
    height: 60,
    borderRadius: 30,
    paddingHorizontal: 22,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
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
  inputLarge: {
    fontSize: 18,
  },
  clear: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.subtle,
  },
  clearText: {
    fontSize: 20,
    lineHeight: 22,
    color: colors.textSecondary,
  },
});
