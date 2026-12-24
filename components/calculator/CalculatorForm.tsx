import { type ComponentRef, type ReactNode, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, TextStyle, View } from 'react-native';

import { selectedUnit, unitKey } from '@/calculators/form';
import type { CalculatorValues, InputField, UnitOption } from '@/calculators/types';
import { CheckIcon } from '@/components/icons';
import { DateField } from './DateField';
import { checkboxProps, describedByError, errorId, headingLevel, optionProps } from '@/components/ui/webProps';
import { themedStyles, useColors } from '@/context/ThemeContext';

interface CalculatorFormProps {
  fields: InputField[];
  values: CalculatorValues;
  /** Validation messages keyed by field id. */
  errors: Record<string, string>;
  /** Receives a field's value, or for a field with several units its unit under `${fieldId}Unit`. */
  onChange: (key: string, value: string | boolean) => void;
  onSubmit: () => void;
  onReset: () => void;
  /** The Calculate button, unless the screen keeps it in view itself. */
  footer?: ReactNode;
  /** Receives each field's container so the screen can scroll to it (e.g. the first error). */
  fieldRef?: (fieldId: string, view: ViewRef | null) => void;
}

/** A mounted View, as a ref receives it. */
export type ViewRef = ComponentRef<typeof View>;

type FieldProps = {
  field: InputField;
  value: CalculatorValues[string] | undefined;
  /** The unit chosen for a field with several units. */
  unit?: UnitOption;
  error?: string;
  onChange: (value: string | boolean) => void;
  onUnitChange: (unit: string) => void;
  onSubmit: () => void;
};

/**
 * The input row's border already shows focus, so the browser's own outline is removed on the web.
 * React Native's types don't list outlineStyle 'none', which React Native Web supports.
 */
const WEB_NO_OUTLINE = { outlineWidth: 0, outlineStyle: 'none' } as unknown as TextStyle;

const asText = (value: CalculatorValues[string] | undefined) => (typeof value === 'string' ? value : '');

function FieldError({ fieldId, message }: { fieldId: string; message?: string }) {
  const styles = useStyles();
  if (!message) return null;
  return (
    <Text nativeID={errorId(fieldId)} style={styles.fieldError}>
      {message}
    </Text>
  );
}

function Label({ field }: { field: InputField }) {
  const styles = useStyles();
  return (
    <>
      <Text style={styles.label}>{field.label}</Text>
      {field.hint ? <Text style={styles.hint}>{field.hint}</Text> : null}
    </>
  );
}

/** Lets the user enter a value in any of the field's units (e.g. mg/dL or µmol/L). */
function UnitPicker({ field, unit, onUnitChange }: Pick<FieldProps, 'field' | 'unit' | 'onUnitChange'>) {
  const styles = useStyles();
  const units = field.units ?? [];
  return (
    <View style={styles.unitPicker} accessibilityRole="radiogroup" accessibilityLabel={`${field.label} unit`}>
      {units.map((option, index) => {
        const selected = option.value === unit?.value;
        return (
          <Pressable
            key={option.value}
            testID={`field-${field.id}-unit-${option.value}`}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            {...optionProps('radio', selected, unit ? selected : index === 0)}
            accessibilityLabel={option.label}
            onPress={() => onUnitChange(option.value)}
            style={[styles.unitOption, selected && styles.unitOptionSelected]}
          >
            <Text style={[styles.unitOptionText, selected && styles.unitOptionTextSelected]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function NumberField({ field, value, unit, error, onChange, onUnitChange, onSubmit }: FieldProps) {
  const styles = useStyles();
  const colors = useColors();
  const [focused, setFocused] = useState(false);
  const unitLabel = unit?.label ?? field.unit;
  return (
    <>
      <View style={styles.labelRow}>
        <View style={styles.labelText}>
          <Label field={field} />
        </View>
        {(field.units?.length ?? 0) > 1 ? <UnitPicker field={field} unit={unit} onUnitChange={onUnitChange} /> : null}
      </View>
      <View style={[styles.inputRow, focused && styles.inputRowFocused, !!error && styles.inputRowError]}>
        <TextInput
          testID={`field-${field.id}`}
          accessibilityLabel={unitLabel ? `${field.label} (${unitLabel})` : field.label}
          {...describedByError(field.id, !!error)}
          style={styles.input}
          value={asText(value)}
          // Kept exactly as typed: the calculator reads a decimal comma, and refuses a comma that
          // could be a thousands separator instead of guessing (see parseNumber).
          onChangeText={onChange}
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
        {unitLabel ? <Text style={styles.unit}>{unitLabel}</Text> : null}
      </View>
      <FieldError fieldId={field.id} message={error} />
    </>
  );
}

function OptionField({ field, value, error, onChange }: FieldProps) {
  const styles = useStyles();
  const options = field.options ?? [];
  // Short choices such as Male / Female sit side by side, wrapping where the screen is narrow;
  // longer ones are joined in a list, which keeps long scores short.
  const inline = options.every(option => option.label.length <= 14);
  const answered = options.some(option => option.value === value);
  return (
    <>
      <Label field={field} />
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={field.label}
        {...describedByError(field.id, !!error)}
        style={inline ? styles.optionsInline : [styles.optionsList, !!error && styles.optionError]}
      >
        {options.map((option, index) => {
          const selected = value === option.value;
          return (
            <Pressable
              key={option.value}
              testID={`field-${field.id}-${option.value}`}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              {...optionProps('radio', selected, answered ? selected : index === 0)}
              accessibilityLabel={option.label}
              onPress={() => onChange(option.value)}
              style={({ pressed }) => [
                styles.option,
                inline ? styles.optionInline : index > 0 && styles.optionDivider,
                inline && !!error && styles.optionError,
                selected && styles.optionSelected,
                pressed && styles.optionPressed,
              ]}
            >
              <View style={[styles.radioOuter, selected && styles.radioOuterSelected]}>
                {selected ? <View style={styles.radioInner} /> : null}
              </View>
              <Text style={[styles.optionLabel, !inline && styles.optionLabelFill, selected && styles.optionLabelSelected]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <FieldError fieldId={field.id} message={error} />
    </>
  );
}

function CheckboxField({ field, value, error, onChange }: FieldProps) {
  const styles = useStyles();
  const colors = useColors();
  const checked = value === true;
  return (
    <>
      <Pressable
        testID={`field-${field.id}`}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        {...checkboxProps(checked)}
        accessibilityLabel={field.label}
        onPress={() => onChange(!checked)}
        style={({ pressed }) => [
          styles.checkboxRow,
          !!error && styles.optionError,
          checked && styles.checkboxRowChecked,
          pressed && styles.optionPressed,
        ]}
      >
        <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
          {checked ? <CheckIcon size={14} color={colors.onFill} weight="bold" /> : null}
        </View>
        <View style={styles.checkboxText}>
          <Text style={styles.checkboxLabel}>{field.label}</Text>
          {field.hint ? <Text style={[styles.hint, styles.checkboxHint]}>{field.hint}</Text> : null}
        </View>
      </Pressable>
      <FieldError fieldId={field.id} message={error} />
    </>
  );
}

function DateInputField({ field, value, error, onChange }: FieldProps) {
  return (
    <>
      <Label field={field} />
      <DateField
        testID={`field-${field.id}`}
        label={field.label}
        value={asText(value)}
        placeholder={field.placeholder}
        hasError={!!error}
        errorId={errorId(field.id)}
        onChange={onChange}
      />
      <FieldError fieldId={field.id} message={error} />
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
  onChange,
  onSubmit,
  onReset,
  footer,
  fieldRef,
}: CalculatorFormProps) {
  const styles = useStyles();

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title} accessibilityRole="header" {...headingLevel(2)}>Input values</Text>
        <Pressable testID="reset-button" onPress={onReset} accessibilityRole="button" accessibilityLabel="Reset all inputs" style={styles.resetButton}>
          <Text style={styles.resetButtonText}>Reset</Text>
        </Pressable>
      </View>

      {fields.map(field => (
        <View key={field.id} ref={view => fieldRef?.(field.id, view)} style={styles.fieldBlock}>
          <Field
            field={field}
            value={values[field.id]}
            unit={selectedUnit(field, values)}
            error={errors[field.id]}
            onChange={value => onChange(field.id, value)}
            onUnitChange={unit => onChange(unitKey(field.id), unit)}
            onSubmit={onSubmit}
          />
        </View>
      ))}

      {footer}
    </View>
  );
}

const useStyles = themedStyles(colors =>
  StyleSheet.create({
    card: {
      padding: 16,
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
      marginBottom: 12,
    },
    title: {
      fontSize: 16,
      color: colors.text,
      fontFamily: 'DMSans_600SemiBold',
    },
    resetButton: {
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: 16,
      borderRadius: 8,
      backgroundColor: colors.subtle,
    },
    resetButtonText: {
      color: colors.primary,
      fontSize: 14,
      fontFamily: 'DMSans_500Medium',
    },
    fieldBlock: {
      marginBottom: 16,
    },
    label: {
      fontSize: 16,
      color: colors.textSecondary,
      marginBottom: 6,
      fontFamily: 'DMSans_500Medium',
    },
    hint: {
      fontSize: 13,
      lineHeight: 18,
      color: colors.textMuted,
      marginTop: -4,
      marginBottom: 8,
      fontFamily: 'DMSans_400Regular',
    },
    labelRow: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      columnGap: 8,
      // Many or long units go under the label on a narrow screen, on two lines if need be.
      flexWrap: 'wrap',
    },
    labelText: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 110,
    },
    unitPicker: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      maxWidth: '100%',
      borderWidth: 1,
      borderColor: colors.fieldBorder,
      borderRadius: 8,
      overflow: 'hidden',
      marginBottom: 8,
    },
    unitOption: {
      minHeight: 44,
      minWidth: 44,
      flexGrow: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 12,
      backgroundColor: colors.surface,
    },
    unitOptionSelected: {
      backgroundColor: colors.primaryFill,
    },
    unitOptionText: {
      fontSize: 13,
      color: colors.textSecondary,
      fontFamily: 'DMSans_500Medium',
    },
    unitOptionTextSelected: {
      color: colors.onFill,
    },
    inputRow: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.fieldBorder,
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
      ...Platform.select({ web: WEB_NO_OUTLINE }),
    },
    unit: {
      fontSize: 16,
      color: colors.textMuted,
      fontFamily: 'DMSans_400Regular',
      marginLeft: 8,
    },
    optionsList: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      overflow: 'hidden',
    },
    optionsInline: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    option: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 44,
      paddingVertical: 9,
      paddingHorizontal: 14,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    optionInline: {
      // As wide as its label, sharing any space left in the row.
      flexGrow: 1,
      paddingHorizontal: 11,
      borderWidth: 1,
      borderRadius: 8,
    },
    optionDivider: {
      borderTopWidth: 1,
    },
    optionSelected: {
      borderColor: colors.primary,
      backgroundColor: colors.primaryTint,
    },
    checkboxRowChecked: {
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
      borderColor: colors.fieldBorder,
      marginRight: 10,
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
      backgroundColor: colors.primaryFill,
    },
    optionLabelFill: {
      flex: 1,
    },
    optionLabel: {
      flexShrink: 1,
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
      minHeight: 48,
      paddingVertical: 10,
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
      borderColor: colors.fieldBorder,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    checkboxChecked: {
      borderColor: colors.primary,
      backgroundColor: colors.primaryFill,
    },
    checkboxText: {
      flex: 1,
    },
    checkboxHint: {
      marginTop: 2,
      marginBottom: 0,
    },
    checkboxLabel: {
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
  }),
);
