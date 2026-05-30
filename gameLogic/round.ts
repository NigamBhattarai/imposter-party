import { categories, getCategoryLabel, getWords } from '../data/categories';
import { GameConfig, Round, ScoreResult, VoteMap } from './types';

const fallbackWord = {
  word: 'mystery',
  hint: 'something unknown that needs figuring out',
  difficulty: 'Easy' as const
};

const pick = <T,>(items: T[], fallback: T) => (items.length > 0 ? items[Math.floor(Math.random() * items.length)] : fallback);

const shuffle = <T,>(items: T[]) => {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
};

export function createRound(config: GameConfig): Round {
  const validCategoryIds = new Set(categories.map((category) => category.id));
  const safeCategories = config.categories.filter((category) => validCategoryIds.has(category));
  const selectedCategory = pick(safeCategories, 'random');
  const categoryWords = getWords(selectedCategory, config.difficulty);
  const selectedItem = config.customWord?.trim()
    ? {
        word: config.customWord.trim(),
        hint: config.customCategory?.trim() ? `Related to ${config.customCategory.trim()}` : 'Custom clue chosen by the host'
      }
    : pick(categoryWords, fallbackWord);
  const word = selectedItem.word;
  const hint = selectedItem.hint;
  const safePlayers = config.players.length >= 3 ? config.players : [
    { id: 1, name: 'Player 1', avatar: '🙂' },
    { id: 2, name: 'Player 2', avatar: '😎' },
    { id: 3, name: 'Player 3', avatar: '🥳' }
  ];
  const imposterIds = shuffle(safePlayers.map((player) => player.id)).slice(
    0,
    Math.min(Math.max(1, config.imposterCount), safePlayers.length - 1)
  );

  const players = safePlayers.map((player, index) => {
    const isImposter = imposterIds.includes(player.id);
    return {
      id: player.id,
      name: player.name.trim() || `Player ${index + 1}`,
      avatar: player.avatar || '🙂',
      isImposter,
      word: isImposter ? undefined : word,
      hint: isImposter ? buildHint(word, hint, config.hintMode) : undefined
    };
  });

  return {
    word,
    hint,
    categoryLabel: config.customCategory?.trim() || getCategoryLabel(selectedCategory),
    difficulty: config.difficulty,
    players,
    imposterIds
  };
}

export function scoreVotes(round: Round, votes: VoteMap): ScoreResult {
  const voteCounts: Record<number, number> = {};
  Object.values(votes).forEach((suspectId) => {
    voteCounts[suspectId] = (voteCounts[suspectId] ?? 0) + 1;
  });

  const highestVotes = Math.max(0, ...Object.values(voteCounts));
  const suspectedIds = Object.entries(voteCounts)
    .filter(([, count]) => count === highestVotes)
    .map(([id]) => Number(id));

  const caughtIds = suspectedIds.filter((id) => round.imposterIds.includes(id));
  const playersWin = caughtIds.length > 0 && round.imposterIds.every((id) => suspectedIds.includes(id));

  return { suspectedIds, caughtIds, playersWin, voteCounts };
}

function buildHint(word: string, hint: string, mode: GameConfig['hintMode']) {
  if (mode === 'none') {
    return undefined;
  }
  if (mode === 'first-letter') {
    return `Starts with "${word[0].toUpperCase()}"`;
  }
  return hint;
}
