import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { AppTheme } from './theme';

type Props = {
  label: string;
  selected: boolean;
  theme: AppTheme;
  onPress: () => void;
};

export function ChoiceChip({ label, selected, theme, onPress }: Props) {
  const styles = makeStyles(theme, selected);
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.chip, pressed && styles.pressed]}>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const makeStyles = (theme: AppTheme, selected: boolean) =>
  StyleSheet.create({
    chip: {
      minHeight: 44,
      borderRadius: theme.radius.sm,
      paddingHorizontal: theme.space.md,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: selected ? theme.colors.primary : theme.colors.border,
      backgroundColor: selected ? theme.colors.primary : theme.colors.surface
    },
    label: {
      color: selected ? theme.colors.primaryText : theme.colors.text,
      fontSize: 15,
      fontWeight: '800'
    },
    pressed: {
      opacity: 0.82
    }
  });
