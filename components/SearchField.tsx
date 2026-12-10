import { type ComponentRef, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput } from 'react-native';

import Search from '@/assets/svg/Search.svg';

interface SearchFieldProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export function SearchField({ value, onChangeText, placeholder = 'Search calculators' }: SearchFieldProps) {
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      onPress={() => inputRef.current?.focus()}
      accessible={false}
      style={[styles.container, focused && styles.containerFocused]}
    >
      <TextInput
        ref={inputRef}
        testID="search-input"
        style={styles.input}
        placeholder={placeholder}
        accessibilityLabel={placeholder}
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor="#8A8A8A"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoCorrect={false}
        autoCapitalize="none"
        clearButtonMode="while-editing"
        returnKeyType="search"
      />
      {!focused && <Search width={22} height={22} stroke="#7C7C7C" />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F4F4F4',
    marginVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    height: 50,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  containerFocused: {
    backgroundColor: '#FFFFFF',
    borderColor: '#3D50B5',
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    color: '#000000',
    fontFamily: 'DMSans_400Regular',
    ...Platform.select({ web: { outlineWidth: 0 } }),
  },
});
