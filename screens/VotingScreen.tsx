import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { ChoiceChip } from '../components/ChoiceChip';
import { AppTheme } from '../components/theme';
import { Round, VoteMap } from '../gameLogic/types';

type Props = {
  theme: AppTheme;
  round: Round;
  votes: VoteMap;
  onVotesChange: (votes: VoteMap) => void;
  onFinish: () => void;
};

export function VotingScreen({ theme, round, votes, onVotesChange, onFinish }: Props) {
  const [voterIndex, setVoterIndex] = useState(0);
  const voter = round.players[voterIndex];
  const styles = makeStyles(theme);
  const currentVote = votes[voter.id];
  const isLast = voterIndex + 1 === round.players.length;
  const eligiblePlayers = round.players.filter((player) => player.id !== voter.id);

  const choose = (suspectId: number) => {
    onVotesChange({ ...votes, [voter.id]: suspectId });
  };

  const next = () => {
    if (isLast) {
      onFinish();
      return;
    }
    setVoterIndex((index) => index + 1);
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.kicker}>
          Vote {voterIndex + 1} of {round.players.length}
        </Text>
        <Text style={styles.title}>
          {voter.avatar} {voter.name}
        </Text>
        <Text style={styles.subtitle}>Pick who you think is the Imposter.</Text>
      </View>

      <View style={styles.playerGrid}>
        {eligiblePlayers.map((player) => (
          <ChoiceChip
            key={player.id}
            label={`${player.avatar} ${player.name}`}
            selected={currentVote === player.id}
            theme={theme}
            onPress={() => choose(player.id)}
          />
        ))}
      </View>

      <Button
        label={isLast ? 'Reveal Results' : 'Next Voter'}
        theme={theme}
        onPress={next}
        disabled={currentVote === undefined}
      />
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
      fontSize: 40,
      fontWeight: '900'
    },
    subtitle: {
      color: theme.colors.muted,
      fontSize: 18
    },
    playerGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.space.sm
    }
  });
