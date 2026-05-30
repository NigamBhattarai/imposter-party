import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, Vibration, View } from 'react-native';
import { Button } from '../components/Button';
import { AppTheme } from '../components/theme';
import { Round } from '../gameLogic/types';

type Props = {
  theme: AppTheme;
  round: Round;
  onCancel: () => void;
  onComplete: () => void;
};

export function RevealScreen({ theme, round, onCancel, onComplete }: Props) {
  const [playerIndex, setPlayerIndex] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [completedReveal, setCompletedReveal] = useState(false);
  const flip = useRef(new Animated.Value(0)).current;
  const player = round.players[playerIndex];
  const nextPlayer = round.players[playerIndex + 1];
  const styles = makeStyles(theme);

  useEffect(() => {
    Animated.spring(flip, {
      toValue: isHolding ? 1 : 0,
      useNativeDriver: true,
      friction: 8,
      tension: 90
    }).start();
  }, [flip, isHolding]);

  const rotateY = flip.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg']
  });
  const innerRotateY = flip.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '-180deg']
  });

  const startHold = () => {
    Vibration.vibrate(25);
    setIsHolding(true);
    setCompletedReveal(true);
  };

  const endHold = () => {
    setIsHolding(false);
  };

  const next = () => {
    setIsHolding(false);
    setCompletedReveal(false);
    if (playerIndex + 1 >= round.players.length) {
      onComplete();
      return;
    }
    setPlayerIndex((index) => index + 1);
  };

  return (
    <View style={styles.content}>
      <Pressable accessibilityRole="button" style={styles.cancelButton} onPress={onCancel}>
        <Text style={styles.cancelText}>X</Text>
      </Pressable>

      <View style={styles.top}>
        <Text style={styles.kicker}>
          Player {playerIndex + 1} of {round.players.length}
        </Text>
        <Text style={styles.title}>Private Reveal</Text>
        <Text style={styles.subtitle}>Pass the phone, then press and hold the card.</Text>
      </View>

      <Pressable onPressIn={startHold} onPressOut={endHold} style={styles.cardTouch}>
        <Animated.View style={[styles.card, { transform: [{ perspective: 900 }, { rotateY }] }]}>
          <Animated.View style={[styles.innerCard, { transform: [{ rotateY: innerRotateY }] }]}>
            {isHolding ? (
              player.isImposter ? (
                <>
                  <Text style={styles.avatar}>{player.avatar}</Text>
                  <Text style={styles.roleDanger}>You are the Imposter</Text>
                  <Text style={styles.cardCopy}>hint: {player.hint ?? 'No word. Blend in carefully.'}</Text>
                </>
              ) : (
                <>
                  <Text style={styles.roleSafe}>Secret word</Text>
                  <Text style={styles.word}>{player.word}</Text>
                  <Text style={styles.cardCopy}>Category: {round.categoryLabel}</Text>
                </>
              )
            ) : (
              <>
                <Text style={styles.avatar}>{player.avatar}</Text>
                <Text style={styles.playerName}>{player.name}</Text>
                {nextPlayer ? (
                  <Text style={styles.cardCopy}>
                    Pass the phone to <Text style={styles.highlightName}>{nextPlayer.name}</Text>
                  </Text>
                ) : (
                  <Text style={styles.cardCopy}>Last reveal before discussion</Text>
                )}
              </>
            )}
          </Animated.View>
        </Animated.View>
      </Pressable>

      <View style={styles.actions}>
        {completedReveal ? (
          <Button label={playerIndex + 1 === round.players.length ? 'Start Discussion' : 'Next Player ->'} theme={theme} onPress={next} />
        ) : (
          <Text style={styles.waitingText}>Next unlocks after this player reveals and releases.</Text>
        )}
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
    cancelButton: {
      position: 'absolute',
      top: theme.space.lg,
      right: theme.space.lg,
      zIndex: 10,
      width: 46,
      height: 46,
      borderRadius: theme.radius.sm,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.surfaceStrong,
      borderColor: theme.colors.border,
      borderWidth: 1
    },
    cancelText: {
      color: theme.colors.text,
      fontSize: 30,
      lineHeight: 32,
      fontWeight: '900'
    },
    top: {
      paddingRight: 54,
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
      fontSize: 17,
      lineHeight: 24
    },
    cardTouch: {
      minHeight: 330
    },
    card: {
      minHeight: 330,
      borderRadius: theme.radius.lg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
      padding: theme.space.lg,
      justifyContent: 'center',
      alignItems: 'center'
    },
    innerCard: {
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.space.md,
      width: '100%'
    },
    avatar: {
      fontSize: 70
    },
    playerName: {
      color: theme.colors.text,
      fontSize: 38,
      fontWeight: '900',
      textAlign: 'center'
    },
    roleDanger: {
      color: theme.colors.danger,
      fontSize: 33,
      fontWeight: '900',
      textAlign: 'center'
    },
    roleSafe: {
      color: theme.colors.secondary,
      fontSize: 22,
      fontWeight: '900'
    },
    word: {
      color: theme.colors.text,
      fontSize: 44,
      fontWeight: '900',
      textAlign: 'center'
    },
    cardCopy: {
      color: theme.colors.muted,
      fontSize: 18,
      lineHeight: 25,
      textAlign: 'center'
    },
    highlightName: {
      color: theme.colors.primary,
      fontWeight: '900'
    },
    actions: {
      minHeight: 64,
      justifyContent: 'center'
    },
    waitingText: {
      color: theme.colors.muted,
      textAlign: 'center',
      fontSize: 16,
      lineHeight: 23,
      fontWeight: '700'
    }
  });
