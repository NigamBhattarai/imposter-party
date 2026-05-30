import React, { useMemo, useState } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { NestableScrollContainer } from 'react-native-draggable-flatlist';
import { StatusBar } from 'expo-status-bar';
import { DiscussionScreen } from './screens/DiscussionScreen';
import { ResultsScreen } from './screens/ResultsScreen';
import { RevealScreen } from './screens/RevealScreen';
import { SetupScreen } from './screens/SetupScreen';
import { VotingScreen } from './screens/VotingScreen';
import { createRound, scoreVotes } from './gameLogic/round';
import { AppTheme, buildTheme } from './components/theme';
import { GameConfig, Round, VoteMap } from './gameLogic/types';
import { SafeAreaView } from 'react-native-safe-area-context';

type Screen = 'setup' | 'reveal' | 'discussion' | 'voting' | 'results';

export default function App() {
  const scheme = useColorScheme();
  const theme = useMemo(() => buildTheme(scheme === 'dark'), [scheme]);
  const [screen, setScreen] = useState<Screen>('setup');
  const [round, setRound] = useState<Round | null>(null);
  const [votes, setVotes] = useState<VoteMap>({});
  const [config, setConfig] = useState<GameConfig | null>(null);

  const startRound = (nextConfig: GameConfig) => {
    setConfig(nextConfig);
    setRound(createRound(nextConfig));
    setVotes({});
    setScreen('reveal');
  };

  const reset = () => {
    setRound(null);
    setVotes({});
    setScreen('setup');
  };

  const styles = makeStyles(theme);

  return (
    <GestureHandlerRootView>
<NestableScrollContainer>
      <SafeAreaView style={styles.root}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        {screen === 'setup' && <SetupScreen theme={theme} onStart={startRound} />}
        {screen === 'reveal' && round && (
          <RevealScreen theme={theme} round={round} onCancel={reset} onComplete={() => setScreen('discussion')} />
        )}
        {screen === 'discussion' && round && config && (
          <DiscussionScreen
            theme={theme}
            timerMinutes={config.timerMinutes}
            onVote={() => setScreen('voting')}
            onSkipVote={() => setScreen('results')}
          />
        )}
        {screen === 'voting' && round && (
          <VotingScreen
            theme={theme}
            round={round}
            votes={votes}
            onVotesChange={setVotes}
            onFinish={() => setScreen('results')}
          />
        )}
        {screen === 'results' && round && (
          <ResultsScreen theme={theme} round={round} result={scoreVotes(round, votes)} onNewGame={reset} />
        )}
      </SafeAreaView>
    </NestableScrollContainer>
    </GestureHandlerRootView>
  );
}

const makeStyles = (theme: AppTheme) =>
  StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: theme.colors.background
    }
  });
