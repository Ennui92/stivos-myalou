export type GameId =
  | 'ufov'
  | 'start'
  | 'stroop'
  | 'trail'
  | 'relay'
  | 'pairs'
  | 'pattern'
  | 'digits';

export interface GameResult {
  id: GameId;
  level: number;
  score: number; // 0-100
  stars: 1 | 2 | 3;
  detail?: Record<string, number>;
}

export interface SessionRecord {
  date: string; // YYYY-MM-DD
  games: GameResult[];
  recallCorrect: number;
  recallTotal: number;
  points: number;
}

export interface RaceRecord {
  date: string;
  reactionMs: number;
  ufovMs: number;
  recallCorrect: number; // out of 5
  trailSec: number;
  trailErrors: number;
  formIndex: number; // 0-100
}

export interface QuizQuestion {
  id: string;
  category: 'sports' | 'history' | 'rempetiko' | 'general';
  q: string;
  correct: string;
  wrong: string[];
  fact: string;
  difficulty: 1 | 2 | 3;
}
