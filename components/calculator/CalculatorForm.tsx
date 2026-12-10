import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import type { CalculatorValues, InputField } from '@/calculators/types';
import { DateField } from './DateField';
import { calculatorColors as colors } from './theme';

interface CalculatorFormProps {
  fields: InputField[];
  values: CalculatorValues;
  /** Validation messages keyed by field id. */
  errors: Record<string, string>;
  /** A message about the form as a whole, shown above the Calculate button. */
  formError: string | null;
  onChange: (fieldId: string, value: string | boolean) => void;
  onSubmit: () => void;
  onReset: () => void;
  /** Receives each field's container so the screen can scroll to it (e.g. the first error). */
  fieldRef?: (fieldId: string, view: View | null) => void;
}

type FieldProps = {
  field: InputField;
  value: CalculatorValues[string] | undefined;
  error?: string;
  onChange: (value: string | boolean) => void;
  onSubmit: () => void;
};

const asText = (value: CalculatorValues[string] | undefined) => (typeof value === 'string' ? value : '');

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <Text style={styles.fieldError}>{message}</Text>;
}

function NumberField({ field, value, error, onChange, onSubmit }: FieldProps) {
  const [focused, setFocused] = useState(false);
  return (
    <>
      <Text style={styles.label}>{field.label}</Text>
      <View style={[styles.inputRow, focused && styles.inputRowFocused, !!error && styles.inputRowError]}>
        <TextInput
          testID={`field-${field.id}`}
          accessibilityLabel={field.unit ? `${field.label} (${field.unit})` : field.label}
          style={styles.input}
          value={asText(value)}
          // Some keyboards (e.g. in many European locales) type a decimal comma; the formulas need a point.
          onChangeText={text => onChange(field.type === 'number' ? text.replace(/,/g, '.') : text)}
          keyboardType={field.keyboardType ?? 'decimal-pad'}
          placeholder={field.placeholder ?? 'Enter value'}
          placeholderTextColor={colors.placeholder}
          returnKeyType="done"
          // Enter submits on the web, as a form would; on phones the key just closes the keyboard.
          onSubmitEditing={Platform.OS === 'web' ? onSubmit : undefined}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          selectionColor={colors.primary}
          underlineColorAndroid="transparent"
        />
        {field.unit ? <Text style={styles.unit}>{field.unit}</Text> : null}
      </View>
      <FieldError message={error} />
    </>
  );
}

function OptionField({ field, value, error, onChange }: FieldProps) {
  const options = field.options ?? [];
  // Short choices such as Male / Female or Yes / No sit side by side; longer ones stack.
  const inline = options.length <= 3 && options.every(option => option.label.length <= 14);
  return (
    <>
      <Text style={styles.label}>{field.label}</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel={field.label} style={inline ? styles.optionsInline : styles.optionsStacked}>
        {options.map(option => {
          const selected = value === option.value;
          return (
            <Pressable
              key={option.value}
              testID={`field-${field.id}-${option.value}`}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={option.label}
              onPress={() => onChange(option.value)}
              style={({ pressed }) => [
                styles.option,
                inline && styles.optionInline,
                !!error && styles.optionError,
                selected && styles.optionSelected,
                pressed && styles.optionPressed,
              ]}
            >
              <View style={[styles.radioOuter, selected && styles.radioOuterSelected]}>
                {selected ? <View style={styles.radioInner} /> : null}
              </View>
              <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <FieldError message={error} />
    </>
  );
}

function CheckboxField({ field, value, error, onChange }: FieldProps) {
  const checked = value === true;
  return (
    <>
      <Pressable
        testID={`field-${field.id}`}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        accessibilityLabel={field.label}
        onPress={() => onChange(!checked)}
        style={({ pressed }) => [
          styles.checkboxRow,
          !!error && styles.optionError,
          checked && styles.optionSelected,
          pressed && styles.optionPressed,
        ]}
      >
        <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
          {checked ? <Text style={styles.checkmark}>✓</Text> : null}
        </View>
        <Text style={styles.checkboxLabel}>{field.label}</Text>
      </Pressable>
      <FieldError message={error} />
    </>
  );
}

function DateInputField({ field, value, error, onChange }: FieldProps) {
  return (
    <>
      <Text style={styles.label}>{field.label}</Text>
      <DateField
        testID={`field-${field.id}`}
        label={field.label}
        value={asText(value)}
        placeholder={field.placeholder}
        hasError={!!error}
        onChange={onChange}
      />
      <FieldError message={error} />
    </>
  );
}

function Field(props: FieldProps) {
  switch (props.field.type) {
    case 'select':
    case 'radio':
      return <OptionField {...props} />;
    case 'checkbox':
      return <CheckboxField {...props} />;
    case 'date':
      return <DateInputField {...props} />;
    default:
      return <NumberField {...props} />;
  }
}

/** The calculator inputs, built only from React Native components so it works on iOS, Android and the web. */
export function CalculatorForm({
  fields,
  values,
  errors,
  formError,
  onChange,
  onSubmit,
  onReset,
  fieldRef,
}: CalculatorFormProps) {
  const [submitHovered, setSubmitHovered] = useState(false);

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title} accessibilityRole="header">Input values</Text>
        <Pressable testID="reset-button" onPress={onReset} accessibilityRole="button" accessibilityLabel="Reset all inputs" style={styles.resetButton}>
          <Text style={styles.resetButtonText}>Reset</Text>
        </Pressable>
      </View>

      {fields.map(field => (
        <View key={field.id} ref={view => fieldRef?.(field.id, view)} style={styles.fieldBlock}>
          <Field
            field={field}
            value={values[field.id]}
            error={errors[field.id]}
            onChange={value => onChange(field.id, value)}
            onSubmit={onSubmit}
          />
        </View>
      ))}

      {formError ? (
        <Text testID="form-error" accessibilityRole="alert" style={styles.formError}>
          {formError}
        </Text>
      ) : null}

      <Pressable
        testID="calculate-button"
        accessibilityRole="button"
        onPress={onSubmit}
        onHoverIn={() => setSubmitHovered(true)}
        onHoverOut={() => setSubmitHovered(false)}
        style={({ pressed }) => [
          styles.submitButton,
          submitHovered && styles.submitButtonHover,
          pressed && styles.submitButtonPressed,
        ]}
      >
        <Text style={styles.submitButtonText}>Calculate</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    backgroundColor: colors.surface,
    borderRadius: 12,
    marginVertical: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 16,
    color: colors.text,
    fontFamily: 'DMSans_600SemiBold',
  },
  resetButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: '#F5F5F5',
  },
  resetButtonText: {
    color: colors.primary,
    fontSize: 14,
    fontFamily: 'DMSans_500Medium',
  },
  fieldBlock: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 8,
    fontFamily: 'DMSans_500Medium',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
  },
  inputRowFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryTint,
  },
  inputRowError: {
    borderColor: colors.danger,
    backgroundColor: colors.dangerTint,
  },
  input: {
    flex: 1,
    height: 54,
    fontSize: 16,
    color: colors.text,
    fontFamily: 'DMSans_400Regular',
    paddingVertical: 0,
    ...Platform.select({ web: { outlineWidth: 0 } }),
  },
  unit: {
    fontSize: 16,
    color: colors.textMuted,
    fontFamily: 'DMSans_400Regular',
    marginLeft: 8,
  },
  optionsStacked: {
    gap: 8,
  },
  optionsInline: {
    flexDirection: 'row',
    gap: 8,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface,
  },
  optionInline: {
    flex: 1,
  },
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryTint,
  },
  optionError: {
    borderColor: colors.danger,
  },
  optionPressed: {
    opacity: 0.85,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#9A9A9A',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioOuterSelected: {
    borderColor: colors.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  optionLabel: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
    fontFamily: 'DMSans_400Regular',
  },
  optionLabelSelected: {
    color: colors.primary,
    fontFamily: 'DMSans_500Medium',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#9A9A9A',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  checkboxChecked: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 16,
    fontFamily: 'DMSans_700Bold',
  },
  checkboxLabel: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
    fontFamily: 'DMSans_500Medium',
  },
  fieldError: {
    color: colors.danger,
    fontSize: 13,
    marginTop: 6,
    fontFamily: 'DMSans_400Regular',
  },
  formError: {
    color: colors.danger,
    backgroundColor: colors.dangerTint,
    fontSize: 14,
    lineHeight: 20,
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    fontFamily: 'DMSans_500Medium',
  },
  submitButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    height: 54,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  submitButtonHover: {
    backgroundColor: '#3444A3',
  },
  submitButtonPressed: {
    backgroundColor: colors.primaryPressed,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'DMSans_600SemiBold',
  },
});
