import { type ComponentProps, type ReactNode, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  type PressableStateCallbackType,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type TextStyle,
  View,
} from 'react-native';

import { describedByError, errorId, headingLevel, optionProps, web } from './webProps';
import { themedStyles, useColors } from '@/context/ThemeContext';

/** Whether the pointer is over a Pressable (web only; React Native's types leave it out). */
export const isHovered = (state: PressableStateCallbackType) =>
  (state as PressableStateCallbackType & { hovered?: boolean }).hovered === true;

/** The browser's own focus outline is replaced by the field's border on the web. */
const WEB_NO_OUTLINE = { outlineWidth: 0, outlineStyle: 'none' } as unknown as TextStyle;

/** A scrolling page with a centred column, used by every screen except the calculators. */
export function Page({ title, subtitle, children, testID }: { title?: string; subtitle?: string; children: ReactNode; testID?: string }) {
  const styles = useStyles();
  return (
    <ScrollView
      testID={testID}
      style={styles.page}
      contentContainerStyle={styles.pageContent}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.column}>
        {title ? (
          <Text style={styles.title} accessibilityRole="header" {...headingLevel(1)}>
            {title}
          </Text>
        ) : null}
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        {children}
      </View>
    </ScrollView>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  const styles = useStyles();
  return (
    <Text style={styles.sectionTitle} accessibilityRole="header" {...headingLevel(2)}>
      {children}
    </Text>
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'link';

export function Button({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  testID,
}: {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  testID?: string;
}) {
  const styles = useStyles();
  const colors = useColors();
  const inactive = disabled || loading;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      {...web({ 'aria-busy': loading || undefined })}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        styles[`button_${variant}`],
        pressed && styles.buttonPressed,
        inactive && styles.buttonDisabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' || variant === 'danger' ? colors.onFill : colors.primary} />
      ) : (
        <Text style={[styles.buttonText, styles[`buttonText_${variant}`]]}>{label}</Text>
      )}
    </Pressable>
  );
}

export function TextField({
  label,
  hint,
  error,
  testID,
  multiline,
  ...input
}: {
  label: string;
  hint?: string;
  error?: string;
  testID?: string;
} & Pick<
  ComponentProps<typeof TextInput>,
  | 'value'
  | 'onChangeText'
  | 'placeholder'
  | 'secureTextEntry'
  | 'keyboardType'
  | 'autoComplete'
  | 'textContentType'
  | 'autoCapitalize'
  | 'multiline'
  | 'maxLength'
  | 'onSubmitEditing'
>) {
  const styles = useStyles();
  const colors = useColors();
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      <TextInput
        testID={testID}
        accessibilityLabel={label}
        {...describedByError(testID ?? label, !!error)}
        placeholderTextColor={colors.placeholder}
        autoCorrect={false}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          styles.input,
          multiline && styles.inputMultiline,
          focused && styles.inputFocused,
          !!error && styles.inputError,
          Platform.OS === 'web' && WEB_NO_OUTLINE,
        ]}
        {...input}
      />
      {error ? (
        <Text nativeID={errorId(testID ?? label)} style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

/** A labelled list of options where one can be chosen (shown as chips). */
export function ChoiceGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  error,
  testID,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
  error?: string;
  testID: string;
}) {
  const styles = useStyles();
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={styles.choices}
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        {...describedByError(testID, !!error)}
      >
        {options.map((option, index) => {
          const selected = option.value === value;
          return (
            <Pressable
              key={option.value}
              testID={`${testID}-${option.value}`}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              {...optionProps('radio', selected, value === null ? index === 0 : selected)}
              onPress={() => onChange(option.value)}
              style={[styles.choice, selected && styles.choiceSelected, !!error && !selected && styles.choiceError]}
            >
              <Text style={[styles.choiceText, selected && styles.choiceTextSelected]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
      {error ? (
        <Text nativeID={errorId(testID)} style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

/** A highlighted note, e.g. that accounts are not yet connected to a server. */
export function Notice({ children, testID }: { children: ReactNode; testID?: string }) {
  const styles = useStyles();
  return (
    <View testID={testID} style={styles.notice}>
      <Text style={styles.noticeText}>{children}</Text>
    </View>
  );
}

export const useTextStyles = themedStyles(colors =>
  StyleSheet.create({
    body: {
      fontSize: 16,
      lineHeight: 24,
      color: colors.textSecondary,
      fontFamily: 'DMSans_400Regular',
    },
    muted: {
      fontSize: 14,
      lineHeight: 20,
      color: colors.textMuted,
      fontFamily: 'DMSans_400Regular',
    },
  }),
);

const useStyles = themedStyles(colors =>
  StyleSheet.create({
    page: {
      flex: 1,
      backgroundColor: colors.surface,
    },
    pageContent: {
      paddingHorizontal: 20,
      paddingTop: 24,
      paddingBottom: 48,
    },
    column: {
      width: '100%',
      maxWidth: 720,
      alignSelf: 'center',
    },
    title: {
      fontSize: 28,
      lineHeight: 34,
      color: colors.text,
      fontFamily: 'DMSans_700Bold',
      marginBottom: 6,
    },
    subtitle: {
      fontSize: 16,
      lineHeight: 24,
      color: colors.textMuted,
      fontFamily: 'DMSans_400Regular',
      marginBottom: 16,
    },
    sectionTitle: {
      fontSize: 13,
      letterSpacing: 0.6,
      textTransform: 'uppercase',
      color: colors.textMuted,
      fontFamily: 'DMSans_600SemiBold',
      marginTop: 24,
      marginBottom: 10,
    },
    button: {
      minHeight: 50,
      borderRadius: 8,
      paddingHorizontal: 20,
      alignItems: 'center',
      justifyContent: 'center',
    },
    button_primary: {
      backgroundColor: colors.primaryFill,
    },
    button_secondary: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    button_danger: {
      backgroundColor: colors.dangerFill,
    },
    button_link: {
      minHeight: 44,
      paddingHorizontal: 0,
      alignItems: 'flex-start',
    },
    buttonPressed: {
      opacity: 0.85,
    },
    buttonDisabled: {
      opacity: 0.5,
    },
    buttonText: {
      fontSize: 16,
      fontFamily: 'DMSans_600SemiBold',
    },
    buttonText_primary: {
      color: colors.onFill,
    },
    buttonText_secondary: {
      color: colors.text,
    },
    buttonText_danger: {
      color: colors.onFill,
    },
    buttonText_link: {
      color: colors.primary,
    },
    field: {
      marginBottom: 18,
    },
    label: {
      fontSize: 15,
      color: colors.textSecondary,
      fontFamily: 'DMSans_500Medium',
      marginBottom: 8,
    },
    hint: {
      fontSize: 13,
      lineHeight: 18,
      color: colors.textMuted,
      fontFamily: 'DMSans_400Regular',
      marginTop: -4,
      marginBottom: 8,
    },
    input: {
      minHeight: 50,
      borderWidth: 1,
      borderColor: colors.fieldBorder,
      borderRadius: 8,
      paddingHorizontal: 14,
      fontSize: 16,
      color: colors.text,
      fontFamily: 'DMSans_400Regular',
      backgroundColor: colors.surface,
    },
    inputMultiline: {
      minHeight: 140,
      paddingTop: 12,
      paddingBottom: 12,
    },
    inputFocused: {
      borderColor: colors.primary,
      backgroundColor: colors.primaryTint,
    },
    inputError: {
      borderColor: colors.danger,
      backgroundColor: colors.dangerTint,
    },
    error: {
      color: colors.danger,
      fontSize: 13,
      marginTop: 6,
      fontFamily: 'DMSans_400Regular',
    },
    choices: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    choice: {
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: 16,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    choiceSelected: {
      backgroundColor: colors.primaryFill,
      borderColor: colors.primary,
    },
    choiceError: {
      borderColor: colors.danger,
    },
    choiceText: {
      fontSize: 14,
      color: colors.textSecondary,
      fontFamily: 'DMSans_500Medium',
    },
    choiceTextSelected: {
      color: colors.onFill,
    },
    notice: {
      backgroundColor: colors.warningTint,
      borderColor: colors.warningBorder,
      borderWidth: 1,
      borderRadius: 8,
      padding: 12,
      marginBottom: 20,
    },
    noticeText: {
      fontSize: 14,
      lineHeight: 20,
      color: colors.noticeText,
      fontFamily: 'DMSans_400Regular',
    },
  }),
);
