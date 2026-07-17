import React from 'react';
import type { GameId } from '../types';
import type { GameComponentProps } from './types';
import { UfovGame } from './UfovGame';
import { StartGame } from './StartGame';
import { StroopGame } from './StroopGame';
import { TrailGame } from './TrailGame';
import { RelayGame } from './RelayGame';
import { PairsGame } from './PairsGame';
import { PatternGame } from './PatternGame';
import { DigitsGame } from './DigitsGame';

export interface GameMeta {
  id: GameId;
  title: string;
  emoji: string;
  domain: 'speed' | 'memory' | 'executive';
  Component: React.ComponentType<GameComponentProps>;
}

export const GAMES: Record<GameId, GameMeta> = {
  ufov: { id: 'ufov', title: 'Το Νούμερο του Νικητή', emoji: '👁️', domain: 'speed', Component: UfovGame },
  start: { id: 'start', title: 'Η Εκκίνηση', emoji: '🏁', domain: 'speed', Component: StartGame },
  stroop: { id: 'stroop', title: 'Τα Χρώματα', emoji: '🎨', domain: 'executive', Component: StroopGame },
  trail: { id: 'trail', title: 'Το Δρομολόγιο', emoji: '🗺️', domain: 'executive', Component: TrailGame },
  relay: { id: 'relay', title: 'Οι Ολυμπιακοί Κύκλοι', emoji: '🎯', domain: 'memory', Component: RelayGame },
  pairs: { id: 'pairs', title: 'Τα Ζευγάρια', emoji: '🤝', domain: 'memory', Component: PairsGame },
  pattern: { id: 'pattern', title: 'Το Πρόγραμμα του Προπονητή', emoji: '📋', domain: 'executive', Component: PatternGame },
  digits: { id: 'digits', title: 'Τα Νούμερα Ανάποδα', emoji: '⏱️', domain: 'memory', Component: DigitsGame },
};

// Session plan: the UFOV speed game leads 2 of 3 sessions (it carries
// the strongest evidence), one memory game, one executive game.
export function planSession(totalSessions: number): GameId[] {
  const speed: GameId = totalSessions % 3 === 2 ? 'start' : 'ufov';
  const memoryPool: GameId[] = ['relay', 'pairs', 'digits'];
  const execPool: GameId[] = ['stroop', 'trail', 'pattern'];
  const memory = memoryPool[totalSessions % memoryPool.length];
  const exec = execPool[totalSessions % execPool.length];
  return [speed, memory, exec];
}
