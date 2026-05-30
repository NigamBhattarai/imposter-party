export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type ImposterHintMode = 'none' | 'vague' | 'first-letter';

export type CategoryId =
  | 'food'
  | 'animals'
  | 'movies'
  | 'countries'
  | 'jobs'
  | 'sports'
  | 'technology'
  | 'household'
  | 'school'
  | 'nature'
  | 'travel'
  | 'famousPeople'
  | 'objects'
  | 'actions'
  | 'random';

export type PlayerSetup = {
  id: number;
  name: string;
  avatar: string;
};

export type SavedGroup = {
  groupName: string;
  players: Omit<PlayerSetup, 'id'>[];
};

export type WordItem = {
  word: string;
  hint: string;
  difficulty: Difficulty;
};

export type GameConfig = {
  players: PlayerSetup[];
  imposterCount: number;
  categories: CategoryId[];
  difficulty: Difficulty;
  customWord?: string;
  customCategory?: string;
  hintMode: ImposterHintMode;
  timerMinutes: number;
};

export type SavedGameSettings = GameConfig & {
  customEnabled: boolean;
  groupName: string;
};

export type PlayerRole = {
  id: number;
  name: string;
  avatar: string;
  isImposter: boolean;
  word?: string;
  hint?: string;
};

export type Round = {
  word: string;
  hint: string;
  categoryLabel: string;
  difficulty: Difficulty;
  players: PlayerRole[];
  imposterIds: number[];
};

export type VoteMap = Record<number, number>;

export type ScoreResult = {
  suspectedIds: number[];
  caughtIds: number[];
  playersWin: boolean;
  voteCounts: Record<number, number>;
};
