import React, { useEffect, useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, PanResponder, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { Button } from '../components/Button';
import { ChoiceChip } from '../components/ChoiceChip';
import { Stepper } from '../components/Stepper';
import { AppTheme } from '../components/theme';
import { avatarOptions, randomAvatar } from '../data/avatars';
import { categories } from '../data/categories';
import { loadSavedGroups, loadSavedSettings, saveGroups, saveSettings } from '../gameLogic/groups';
import { CategoryId, Difficulty, GameConfig, ImposterHintMode, PlayerSetup, SavedGameSettings, SavedGroup } from '../gameLogic/types';

type Props = {
  theme: AppTheme;
  onStart: (config: GameConfig) => void;
};

type DragRenderParams = {
  item: PlayerSetup;
  drag: () => void;
  isActive: boolean;
};

const NativeDraggableFlatList =
  Platform.OS === 'web'
    ? null
    : (require('react-native-draggable-flatlist').NestableDraggableFlatList as React.ComponentType<{
        data: PlayerSetup[];
        keyExtractor: (item: PlayerSetup) => string;
        scrollEnabled: boolean;
        activationDistance: number;
        onDragEnd: (params: { data: PlayerSetup[] }) => void;
        renderItem: (params: DragRenderParams) => React.ReactElement;
      }>);

const difficulties: Difficulty[] = ['Easy', 'Medium', 'Hard'];
const hintModes: { id: ImposterHintMode; label: string }[] = [
  { id: 'none', label: 'No hint' },
  { id: 'vague', label: 'Vague hint' },
  { id: 'first-letter', label: 'First letter' }
];

function makePlayers(count: number, startId = 1): PlayerSetup[] {
  return Array.from({ length: count }, (_, index) => ({
    id: startId + index,
    name: `Player ${index + 1}`,
    avatar: randomAvatar(index)
  }));
}

function isDifficulty(value: unknown): value is Difficulty {
  return value === 'Easy' || value === 'Medium' || value === 'Hard';
}

function isHintMode(value: unknown): value is ImposterHintMode {
  return value === 'none' || value === 'vague' || value === 'first-letter';
}

function clampNumber(value: unknown, min: number, max: number, fallback: number) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(Math.max(value, min), max) : fallback;
}

function sanitizePlayers(value: unknown): PlayerSetup[] {
  if (!Array.isArray(value)) {
    return makePlayers(6);
  }

  const players = value
    .slice(0, 20)
    .map((player, index) => {
      if (!player || typeof player !== 'object') {
        return null;
      }
      const candidate = player as Partial<PlayerSetup>;
      return {
        id: typeof candidate.id === 'number' && Number.isFinite(candidate.id) ? candidate.id : index + 1,
        name: typeof candidate.name === 'string' && candidate.name.trim() ? candidate.name : `Player ${index + 1}`,
        avatar: typeof candidate.avatar === 'string' && candidate.avatar ? candidate.avatar : randomAvatar(index)
      };
    })
    .filter((player): player is PlayerSetup => Boolean(player));

  return players.length >= 3 ? players : makePlayers(3);
}

export function SetupScreen({ theme, onStart }: Props) {
  const nextId = useRef(21);
  const settingsLoaded = useRef(false);
  const [players, setPlayers] = useState<PlayerSetup[]>(makePlayers(6));
  const [editingId, setEditingId] = useState<number | null>(1);
  const [imposterCount, setImposterCount] = useState(1);
  const [selectedCategories, setSelectedCategories] = useState<CategoryId[]>(['food', 'animals', 'movies']);
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [hintMode, setHintMode] = useState<ImposterHintMode>('none');
  const [timerMinutes, setTimerMinutes] = useState(5);
  const [customEnabled, setCustomEnabled] = useState(false);
  const [customWord, setCustomWord] = useState('');
  const [customCategory, setCustomCategory] = useState('');
  const [groupName, setGroupName] = useState('Friends');
  const [groups, setGroups] = useState<SavedGroup[]>([]);
  const webDragSteps = useRef<Record<number, number>>({});

  const styles = makeStyles(theme);
  const maxImposters = Math.max(1, players.length - 1);
  const canStart = players.length >= 3 && selectedCategories.length > 0 && players.every((player) => player.name.trim());

  useEffect(() => {
    const validCategoryIds = new Set(categories.map((category) => category.id));

    Promise.all([loadSavedGroups(), loadSavedSettings()])
      .then(([savedGroups, savedSettings]) => {
        setGroups(savedGroups);
        if (savedSettings) {
          const restoredPlayers = sanitizePlayers(savedSettings.players);
          const restoredCategories = savedSettings.categories.filter((category) => validCategoryIds.has(category));
          setPlayers(restoredPlayers);
          nextId.current = Math.max(...restoredPlayers.map((player) => player.id), 0) + 1;
          setEditingId(restoredPlayers[0]?.id ?? null);
          setImposterCount(Math.min(Math.max(1, savedSettings.imposterCount), Math.max(1, restoredPlayers.length - 1)));
          setSelectedCategories(restoredCategories.length > 0 ? restoredCategories : ['random']);
          setDifficulty(isDifficulty(savedSettings.difficulty) ? savedSettings.difficulty : 'Medium');
          setHintMode(isHintMode(savedSettings.hintMode) ? savedSettings.hintMode : 'none');
          setTimerMinutes(clampNumber(savedSettings.timerMinutes, 2, 10, 5));
          setCustomEnabled(Boolean(savedSettings.customEnabled));
          setCustomWord(savedSettings.customWord ?? '');
          setCustomCategory(savedSettings.customCategory ?? '');
          setGroupName(savedSettings.groupName?.trim() || 'Friends');
        }
      })
      .catch(() => {
        setGroups([]);
      })
      .finally(() => {
        settingsLoaded.current = true;
      });
  }, []);

  useEffect(() => {
    if (imposterCount > maxImposters) {
      setImposterCount(maxImposters);
    }
  }, [imposterCount, maxImposters]);

  const config = useMemo<GameConfig>(
    () => ({
      players: players.map((player, index) => ({
        ...player,
        name: player.name.trim() || `Player ${index + 1}`,
        avatar: player.avatar || randomAvatar(index)
      })),
      imposterCount: Math.min(Math.max(1, imposterCount), maxImposters),
      categories: selectedCategories.length > 0 ? selectedCategories : ['random'],
      difficulty,
      customWord: customEnabled ? customWord : undefined,
      customCategory: customEnabled ? customCategory : undefined,
      hintMode,
      timerMinutes
    }),
    [customCategory, customEnabled, customWord, difficulty, hintMode, imposterCount, maxImposters, players, selectedCategories, timerMinutes]
  );

  useEffect(() => {
    if (!settingsLoaded.current) {
      return;
    }

    const settings: SavedGameSettings = {
      ...config,
      customEnabled,
      customWord,
      customCategory,
      groupName
    };

    saveSettings(settings).catch(() => undefined);

    const trimmedName = groupName.trim();
    if (trimmedName) {
      const nextGroups = [
        ...groups.filter((group) => group.groupName.toLowerCase() !== trimmedName.toLowerCase()),
        {
          groupName: trimmedName,
          players: config.players.map(({ name, avatar }) => ({ name, avatar }))
        }
      ];
      setGroups(nextGroups);
      saveGroups(nextGroups).catch(() => undefined);
    }
  }, [config, customCategory, customEnabled, customWord, groupName]);

  const setPlayerCount = (count: number) => {
    setPlayers((current) => {
      if (count > current.length) {
        const additions = Array.from({ length: count - current.length }, (_, index) => {
          const id = nextId.current;
          nextId.current += 1;
          return {
            id,
            name: `Player ${current.length + index + 1}`,
            avatar: randomAvatar(current.length + index)
          };
        });
        return [...current, ...additions];
      }
      return current.slice(0, count);
    });
  };

  const updatePlayer = (id: number, patch: Partial<PlayerSetup>) => {
    setPlayers((current) => current.map((player) => (player.id === id ? { ...player, ...patch } : player)));
  };

  const deletePlayer = (id: number) => {
    setPlayers((current) => (current.length <= 3 ? current : current.filter((player) => player.id !== id)));
    if (editingId === id) {
      setEditingId(null);
    }
  };

  const movePlayer = (id: number, direction: -1 | 1) => {
    setPlayers((current) => {
      const index = current.findIndex((player) => player.id === id);
      const nextIndex = index + direction;
      if (index < 0 || nextIndex < 0 || nextIndex >= current.length) {
        return current;
      }
      const reordered = [...current];
      [reordered[index], reordered[nextIndex]] = [reordered[nextIndex], reordered[index]];
      return reordered;
    });
  };

  const toggleCategory = (category: CategoryId) => {
    setSelectedCategories((current) =>
      current.includes(category) ? current.filter((item) => item !== category) : [...current, category]
    );
  };

  const loadGroup = (group: SavedGroup) => {
    const loaded = group.players.slice(0, 20).map((player, index) => ({
      id: index + 1,
      name: player.name || `Player ${index + 1}`,
      avatar: player.avatar || randomAvatar(index)
    }));
    nextId.current = loaded.length + 1;
    setPlayers(loaded.length >= 3 ? loaded : makePlayers(3));
    setEditingId(loaded[0]?.id ?? 1);
  };

  const deleteGroup = async (name: string) => {
    const nextGroups = groups.filter((group) => group.groupName !== name);
    setGroups(nextGroups);
    await saveGroups(nextGroups);
  };

  const buildWebDragHandlers = (id: number) =>
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dy) > 8 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
      onPanResponderGrant: () => {
        webDragSteps.current[id] = 0;
      },
      onPanResponderMove: (_, gesture) => {
        const nextStep = Math.trunc(gesture.dy / 72);
        const previousStep = webDragSteps.current[id] ?? 0;
        if (nextStep !== previousStep) {
          movePlayer(id, nextStep > previousStep ? 1 : -1);
          webDragSteps.current[id] = nextStep;
        }
      },
      onPanResponderRelease: () => {
        delete webDragSteps.current[id];
      },
      onPanResponderTerminate: () => {
        delete webDragSteps.current[id];
      }
    }).panHandlers;

  const renderPlayerRow = (player: PlayerSetup, isActive = false, drag?: () => void) => {
    const editing = editingId === player.id;
    const webDragHandlers = Platform.OS === 'web' ? buildWebDragHandlers(player.id) : {};
    return (
      <Pressable
        {...webDragHandlers}
        onLongPress={drag}
        delayLongPress={180}
        style={[styles.playerRow, isActive && styles.playerRowActive]}
      >
        <Pressable style={styles.avatar} onPress={() => setEditingId(player.id)}>
          <Text style={styles.avatarText}>{player.avatar}</Text>
        </Pressable>
        <View style={styles.playerBody}>
          {editing ? (
            <TextInput
              value={player.name}
              onChangeText={(name) => updatePlayer(player.id, { name })}
              placeholder="Player name"
              placeholderTextColor={theme.colors.muted}
              style={styles.playerInput}
            />
          ) : (
            <Text style={styles.playerName}>{player.name}</Text>
          )}
          {editing && (
            <View style={styles.avatarGrid}>
              {avatarOptions.map((avatar) => (
                <Pressable
                  key={avatar}
                  style={[styles.avatarChoice, player.avatar === avatar && styles.avatarChoiceSelected]}
                  onPress={() => updatePlayer(player.id, { avatar })}
                >
                  <Text style={styles.avatarChoiceText}>{avatar}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>
        <View style={styles.rowActions}>
          <Pressable style={styles.iconButton} onPress={() => setEditingId(editing ? null : player.id)}>
            <Text style={styles.iconText}>{editing ? 'OK' : 'Edit'}</Text>
          </Pressable>
          <Pressable style={styles.iconButton} disabled={players.length <= 3} onPress={() => deletePlayer(player.id)}>
            <Text style={[styles.iconText, players.length <= 3 && styles.disabledText]}>X</Text>
          </Pressable>
        </View>
      </Pressable>
    );
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.kicker}>Offline pass-and-play</Text>
          <Text style={styles.title}>Imposter Party</Text>
          <Text style={styles.subtitle}>Build the group, pick a word pool, then pass the phone.</Text>
        </View>

        <View style={styles.section}>
          <Stepper label="Players" value={players.length} min={3} max={20} theme={theme} onChange={setPlayerCount} />
          <Stepper
            label="Imposters"
            value={Math.min(imposterCount, maxImposters)}
            min={1}
            max={maxImposters}
            theme={theme}
            onChange={setImposterCount}
          />
          <Stepper label="Discussion timer" value={timerMinutes} min={2} max={10} suffix="min" theme={theme} onChange={setTimerMinutes} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Players</Text>
          {Platform.OS === 'web' || !NativeDraggableFlatList ? (
            <View style={styles.webPlayerList}>
              {players.map((player) => (
                <View key={player.id}>{renderPlayerRow(player)}</View>
              ))}
            </View>
          ) : (
            <NativeDraggableFlatList
              data={players}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              activationDistance={10}
              onDragEnd={({ data }) => setPlayers(data)}
              renderItem={({ item, drag, isActive }) => renderPlayerRow(item, isActive, drag)}
            />
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Party Groups</Text>
          <View style={styles.groupSaveRow}>
            <TextInput value={groupName} onChangeText={setGroupName} placeholder="Group name" placeholderTextColor={theme.colors.muted} style={styles.groupInput} />
          </View>
          <View style={styles.groupGrid}>
            {groups.map((group) => (
              <View key={group.groupName} style={styles.groupPill}>
                <Pressable style={styles.groupLoad} onPress={() => loadGroup(group)}>
                  <Text style={styles.groupText}>{group.groupName}</Text>
                </Pressable>
                <Pressable style={styles.groupDelete} onPress={() => deleteGroup(group.groupName)}>
                  <Text style={styles.groupDeleteText}>X</Text>
                </Pressable>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Categories</Text>
          <View style={styles.chipGrid}>
            {categories.map((category) => (
              <ChoiceChip key={category.id} label={category.label} selected={selectedCategories.includes(category.id)} theme={theme} onPress={() => toggleCategory(category.id)} />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Difficulty</Text>
          <View style={styles.segmentRow}>
            {difficulties.map((item) => (
              <ChoiceChip key={item} label={item} selected={difficulty === item} theme={theme} onPress={() => setDifficulty(item)} />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Imposter clue</Text>
          <View style={styles.chipGrid}>
            {hintModes.map((mode) => (
              <ChoiceChip key={mode.id} label={mode.label} selected={hintMode === mode.id} theme={theme} onPress={() => setHintMode(mode.id)} />
            ))}
          </View>
        </View>

        <View style={styles.customHeader}>
          <Text style={styles.sectionTitle}>Custom word</Text>
          <Switch
            value={customEnabled}
            onValueChange={setCustomEnabled}
            trackColor={{ false: theme.colors.surfaceStrong, true: theme.colors.secondary }}
            thumbColor={theme.colors.surface}
          />
        </View>
        {customEnabled && (
          <View style={styles.section}>
            <TextInput value={customWord} onChangeText={setCustomWord} placeholder="Secret word" placeholderTextColor={theme.colors.muted} style={styles.input} />
            <TextInput value={customCategory} onChangeText={setCustomCategory} placeholder="Custom category" placeholderTextColor={theme.colors.muted} style={styles.input} />
          </View>
        )}

        <Button label="Start Round" theme={theme} onPress={() => onStart(config)} disabled={!canStart} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (theme: AppTheme) =>
  StyleSheet.create({
    flex: {
      flex: 1
    },
    content: {
      padding: theme.space.lg,
      paddingBottom: theme.space.xl,
      gap: theme.space.lg
    },
    header: {
      paddingTop: theme.space.md,
      gap: theme.space.xs
    },
    kicker: {
      color: theme.colors.secondary,
      fontSize: 15,
      fontWeight: '900',
      textTransform: 'uppercase'
    },
    title: {
      color: theme.colors.text,
      fontSize: 42,
      fontWeight: '900'
    },
    subtitle: {
      color: theme.colors.muted,
      fontSize: 18,
      lineHeight: 25
    },
    section: {
      gap: theme.space.sm
    },
    sectionTitle: {
      color: theme.colors.text,
      fontSize: 18,
      fontWeight: '900'
    },
    playerRow: {
      borderRadius: theme.radius.sm,
      borderColor: theme.colors.border,
      borderWidth: 1,
      backgroundColor: theme.colors.surface,
      padding: theme.space.sm,
      flexDirection: 'row',
      gap: theme.space.sm,
      alignItems: 'flex-start'
    },
    playerRowActive: {
      transform: [{ scale: 1.025 }],
      shadowColor: theme.colors.shadow,
      shadowOpacity: 0.22,
      shadowRadius: 10,
      elevation: 6
    },
    avatar: {
      width: 52,
      height: 52,
      borderRadius: theme.radius.sm,
      backgroundColor: theme.colors.surfaceStrong,
      alignItems: 'center',
      justifyContent: 'center'
    },
    avatarText: {
      fontSize: 28
    },
    playerBody: {
      flex: 1,
      gap: theme.space.sm
    },
    playerName: {
      minHeight: 52,
      color: theme.colors.text,
      fontSize: 19,
      fontWeight: '900',
      textAlignVertical: 'center'
    },
    playerInput: {
      minHeight: 52,
      borderRadius: theme.radius.sm,
      backgroundColor: theme.colors.surfaceStrong,
      paddingHorizontal: theme.space.sm,
      color: theme.colors.text,
      fontSize: 18,
      fontWeight: '800'
    },
    avatarGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.space.xs
    },
    avatarChoice: {
      width: 38,
      height: 38,
      borderRadius: theme.radius.sm,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.surfaceStrong,
      borderWidth: 1,
      borderColor: theme.colors.border
    },
    avatarChoiceSelected: {
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.primary
    },
    avatarChoiceText: {
      fontSize: 20
    },
    rowActions: {
      gap: theme.space.xs,
      alignItems: 'flex-end'
    },
    iconButton: {
      minWidth: 42,
      height: 42,
      borderRadius: theme.radius.sm,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.surfaceStrong,
      paddingHorizontal: theme.space.xs
    },
    iconText: {
      color: theme.colors.text,
      fontSize: 13,
      fontWeight: '900'
    },
    disabledText: {
      color: theme.colors.muted
    },
    groupSaveRow: {
      flexDirection: 'row',
      gap: theme.space.sm
    },
    groupInput: {
      flex: 1,
      minHeight: 54,
      borderRadius: theme.radius.sm,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
      paddingHorizontal: theme.space.md,
      color: theme.colors.text,
      fontSize: 17,
      fontWeight: '700'
    },
    saveButton: {
      width: 96
    },
    groupGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.space.sm
    },
    groupPill: {
      flexDirection: 'row',
      borderRadius: theme.radius.sm,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: theme.colors.border
    },
    groupLoad: {
      paddingHorizontal: theme.space.md,
      minHeight: 42,
      justifyContent: 'center',
      backgroundColor: theme.colors.surface
    },
    groupText: {
      color: theme.colors.text,
      fontWeight: '900'
    },
    groupDelete: {
      width: 42,
      minHeight: 42,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.surfaceStrong
    },
    groupDeleteText: {
      color: theme.colors.danger,
      fontSize: 16,
      fontWeight: '900'
    },
    webPlayerList: {
      gap: theme.space.sm
    },
    chipGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.space.sm
    },
    segmentRow: {
      flexDirection: 'row',
      gap: theme.space.sm
    },
    customHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between'
    },
    input: {
      minHeight: 54,
      borderRadius: theme.radius.sm,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
      paddingHorizontal: theme.space.md,
      color: theme.colors.text,
      fontSize: 17,
      fontWeight: '700'
    }
  });
