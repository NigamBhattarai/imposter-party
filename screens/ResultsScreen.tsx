import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { AppTheme } from '../components/theme';
import { Round, ScoreResult } from '../gameLogic/types';

type Props = {
  theme: AppTheme;
  round: Round;
  result: ScoreResult;
  onNewGame: () => void;
};

export function ResultsScreen({ theme, round, result, onNewGame }: Props) {
  const styles = makeStyles(theme);
  const imposters = round.players.filter((player) => player.isImposter);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.kicker}>Round over</Text>
        <Text style={styles.title}>{result.playersWin ? 'Players Win' : 'Imposters Win'}</Text>
        <Text style={styles.subtitle}>The secret word was {round.word}.</Text>
      </View>

      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Imposter reveal</Text>
        {imposters.map((player) => (
          <Text key={player.id} style={styles.line}>
            {player.avatar} {player.name}
          </Text>
        ))}
      </View>

      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Votes</Text>
        {round.players.map((player) => (
          <View key={player.id} style={styles.voteRow}>
            <Text style={styles.voteName}>{player.name}</Text>
            <Text style={styles.voteCount}>{result.voteCounts[player.id] ?? 0}</Text>
          </View>
        ))}
        {result.suspectedIds.length > 0 && (
          <Text style={styles.summary}>
            Most suspected: {result.suspectedIds.map((id) => round.players.find((player) => player.id === id)?.name).join(', ')}
          </Text>
        )}
      </View>

      <Button label="New Game" theme={theme} onPress={onNewGame} />
    </ScrollView>
  );
}

const makeStyles = (theme: AppTheme) =>
  StyleSheet.create({
    content: {
      flexGrow: 1,
      padding: theme.space.lg,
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
      fontSize: 42,
      fontWeight: '900'
    },
    subtitle: {
      color: theme.colors.muted,
      fontSize: 20,
      lineHeight: 28
    },
    panel: {
      borderRadius: theme.radius.md,
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.border,
      borderWidth: 1,
      padding: theme.space.md,
      gap: theme.space.sm
    },
    panelTitle: {
      color: theme.colors.text,
      fontSize: 20,
      fontWeight: '900'
    },
    line: {
      color: theme.colors.danger,
      fontSize: 22,
      fontWeight: '900'
    },
    voteRow: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderBottomWidth: 1,
      borderColor: theme.colors.border
    },
    voteName: {
      color: theme.colors.text,
      fontSize: 17,
      fontWeight: '800'
    },
    voteCount: {
      color: theme.colors.primary,
      fontSize: 20,
      fontWeight: '900'
    },
    summary: {
      color: theme.colors.muted,
      fontSize: 16,
      lineHeight: 23
    }
  });
