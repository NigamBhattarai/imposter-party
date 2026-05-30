import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, Vibration, View } from 'react-native';
import { Button } from '../components/Button';
import { AppTheme } from '../components/theme';

type Props = {
  theme: AppTheme;
  timerMinutes: number;
  onVote: () => void;
  onSkipVote: () => void;
};

export function DiscussionScreen({ theme, timerMinutes, onVote, onSkipVote }: Props) {
  const [secondsLeft, setSecondsLeft] = useState(timerMinutes * 60);
  const [running, setRunning] = useState(false);
  const styles = makeStyles(theme);

  useEffect(() => {
    setSecondsLeft(timerMinutes * 60);
  }, [timerMinutes]);

  useEffect(() => {
    if (!running || secondsLeft <= 0) {
      return;
    }
    const timer = setTimeout(() => setSecondsLeft((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [running, secondsLeft]);

  useEffect(() => {
    if (secondsLeft === 0) {
      setRunning(false);
      Vibration.vibrate([80, 80, 80]);
    }
  }, [secondsLeft]);

  const time = useMemo(() => {
    const minutes = Math.floor(secondsLeft / 60);
    const seconds = secondsLeft % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }, [secondsLeft]);

  return (
    <View style={styles.content}>
      <View style={styles.header}>
        <Text style={styles.kicker}>All roles viewed</Text>
        <Text style={styles.title}>Start Discussion</Text>
        <Text style={styles.subtitle}>Talk, bluff, accuse, defend. When the table is ready, vote.</Text>
      </View>

      <View style={styles.timerPanel}>
        <Text style={styles.timer}>{time}</Text>
        <Text style={styles.timerLabel}>{running ? 'Timer running' : secondsLeft === 0 ? 'Time up' : 'Timer ready'}</Text>
      </View>

      <View style={styles.actions}>
        <Button label={running ? 'Pause Timer' : 'Start Timer'} theme={theme} onPress={() => setRunning((value) => !value)} />
        <Button label="Vote Now" theme={theme} variant="secondary" onPress={onVote} />
        <Button label="Skip Voting" theme={theme} variant="ghost" onPress={onSkipVote} />
      </View>
    </View>
  );
}

const makeStyles = (theme: AppTheme) =>
  StyleSheet.create({
    content: {
      flex: 1,
      padding: theme.space.lg,
      justifyContent: 'space-between',
      gap: theme.space.lg
    },
    header: {
      gap: theme.space.xs
    },
    kicker: {
      color: theme.colors.secondary,
      fontSize: 16,
      fontWeight: '900'
    },
    title: {
      color: theme.colors.text,
      fontSize: 40,
      fontWeight: '900'
    },
    subtitle: {
      color: theme.colors.muted,
      fontSize: 18,
      lineHeight: 26
    },
    timerPanel: {
      minHeight: 240,
      borderRadius: theme.radius.lg,
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.space.sm
    },
    timer: {
      color: theme.colors.text,
      fontSize: 76,
      fontWeight: '900'
    },
    timerLabel: {
      color: theme.colors.muted,
      fontSize: 18,
      fontWeight: '800'
    },
    actions: {
      gap: theme.space.sm
    }
  });
