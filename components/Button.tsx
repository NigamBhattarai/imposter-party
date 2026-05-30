import React from 'react';
import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { AppTheme } from './theme';

type Props = {
  label: string;
  theme: AppTheme;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  disabled?: boolean;
  style?: ViewStyle;
};

export function Button({ label, theme, onPress, variant = 'primary', disabled, style }: Props) {
  const styles = makeStyles(theme, variant, Boolean(disabled));
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && !disabled && styles.pressed, style]}
    >
      <Text style={styles.text} numberOfLines={1} adjustsFontSizeToFit>
        {label}
      </Text>
    </Pressable>
  );
}

const makeStyles = (theme: AppTheme, variant: NonNullable<Props['variant']>, disabled: boolean) => {
  const colorMap = {
    primary: theme.colors.primary,
    secondary: theme.colors.secondary,
    ghost: theme.colors.surfaceStrong,
    danger: theme.colors.danger
  };

  return StyleSheet.create({
    button: {
      minHeight: 54,
      borderRadius: theme.radius.sm,
      paddingHorizontal: theme.space.md,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: disabled ? theme.colors.surfaceStrong : colorMap[variant],
      borderWidth: variant === 'ghost' ? 1 : 0,
      borderColor: theme.colors.border,
      opacity: disabled ? 0.55 : 1
    },
    text: {
      color: variant === 'ghost' ? theme.colors.text : theme.colors.primaryText,
      fontSize: 17,
      fontWeight: '800'
    },
    pressed: {
      transform: [{ scale: 0.98 }],
      opacity: 0.88
    }
  });
};
