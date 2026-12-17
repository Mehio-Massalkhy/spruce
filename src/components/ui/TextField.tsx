import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, ReactNode } from 'react';
import { useState } from 'react';
import {
  Platform,
  StyleSheet,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { colors, radii, spacing } from '@/lib/theme';

import { AppText } from './AppText';

type IconName = ComponentProps<typeof Ionicons>['name'];

type TextFieldProps = {
  label?: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  error?: string;
  hint?: string;
  leftIcon?: IconName;
  right?: ReactNode;
  secureTextEntry?: boolean;
  multiline?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: ComponentProps<typeof TextInput>['autoCapitalize'];
  autoComplete?: ComponentProps<typeof TextInput>['autoComplete'];
  maxLength?: number;
  editable?: boolean;
  returnKeyType?: ComponentProps<typeof TextInput>['returnKeyType'];
  onSubmitEditing?: ComponentProps<typeof TextInput>['onSubmitEditing'];
  autoCorrect?: boolean;
  style?: StyleProp<ViewStyle>;
};

const webInputStyle =
  Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : undefined;

export function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  hint,
  leftIcon,
  right,
  secureTextEntry,
  multiline,
  keyboardType,
  autoCapitalize = 'sentences',
  autoComplete,
  maxLength,
  editable = true,
  returnKeyType,
  onSubmitEditing,
  autoCorrect,
  style,
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.field, style]}>
      {label ? <AppText variant="label">{label}</AppText> : null}
      <View
        style={[
          styles.inputWrap,
          focused && styles.focused,
          error ? styles.invalid : null,
          multiline ? styles.multilineWrap : null,
          !editable ? styles.readOnly : null,
        ]}>
        {leftIcon ? <Ionicons name={leftIcon} size={18} color={colors.muted} /> : null}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          style={[styles.input, multiline && styles.multilineInput, webInputStyle]}
          secureTextEntry={secureTextEntry}
          multiline={multiline}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          autoCorrect={autoCorrect}
          maxLength={maxLength}
          editable={editable}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          textAlignVertical={multiline ? 'top' : 'center'}
        />
        {right}
      </View>
      {error ? (
        <View style={styles.messageRow}>
          <Ionicons name="alert-circle" size={13} color={colors.danger} />
          <AppText variant="caption" tone="danger" style={styles.message}>
            {error}
          </AppText>
        </View>
      ) : hint ? (
        <AppText variant="caption">{hint}</AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing.sm,
  },
  inputWrap: {
    minHeight: 52,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  focused: {
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  invalid: {
    borderColor: colors.danger,
    backgroundColor: '#FFFCFB',
  },
  readOnly: {
    backgroundColor: colors.surfaceAlt,
  },
  multilineWrap: {
    minHeight: 112,
    alignItems: 'flex-start',
    paddingVertical: spacing.md,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: colors.ink,
    paddingVertical: spacing.md,
  },
  multilineInput: {
    minHeight: 84,
    paddingVertical: 0,
    lineHeight: 21,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  message: {
    flex: 1,
  },
});
