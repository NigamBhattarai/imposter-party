import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppTheme } from './theme';

type Props = {
  label: string;
  value: number;
  min: number;
  max: number;
  theme: AppTheme;
  onChange: (value: number) => void;
  suffix?: string;
};

export function Stepper({ label, value, min, max, theme, onChange, suffix }: Props) {
  const styles = makeStyles(theme);
  return (
    <View style={styles.row}>
      <View style={styles.copy}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>
          {value}
          {suffix ? ` ${suffix}` : ''}
        </Text>
      </View>
      <View style={styles.controls}>
        <Pressable style={styles.stepButton} disabled={value <= min} onPress={() => onChange(value - 1)}>
          <Text style={styles.symbol}>-</Text>
        </Pressable>
        <Pressable style={styles.stepButton} disabled={value >= max} onPress={() => onChange(value + 1)}>
          <Text style={styles.symbol}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

const makeStyles = (theme: AppTheme) =>
  StyleSheet.create({
    row: {
      minHeight: 72,
      borderRadius: theme.radius.sm,
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderWidth: 1,
      paddingHorizontal: theme.space.md,
      paddingVertical: theme.space.sm,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: theme.space.md
    },
    copy: {
      flex: 1
    },
    label: {
      color: theme.colors.muted,
      fontSize: 14,
      fontWeight: '700'
    },
    value: {
      color: theme.colors.text,
      fontSize: 24,
      fontWeight: '900',
      marginTop: 2
    },
    controls: {
      flexDirection: 'row',
      gap: theme.space.sm
    },
    stepButton: {
      width: 48,
      height: 48,
      borderRadius: theme.radius.sm,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.surfaceStrong
    },
    symbol: {
      color: theme.colors.text,
      fontSize: 28,
      fontWeight: '900',
      lineHeight: 30
    }
  });
