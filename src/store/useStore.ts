import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { GameId, GameResult, RaceRecord, SessionRecord } from '../types';
import { scheduleSync } from '../firebase';

export interface Settings {
  remindersOn: boolean;
  reminderHour: number;
  reminderMinute: number;
  soundOn: boolean;
  voiceOn: boolean;
  textScale: number; // 1 | 1.15 | 1.3
}

interface State {
  // profile
  name: string;
  deviceId: string;
  onboarded: boolean;
  createdAt: string;
  // settings
  settings: Settings;
  // progress
  streak: number;
  lastSessionDate: string | null;
  totalSessions: number;
  points: number;
  levels: Record<GameId, number>;
  history: SessionRecord[];
  raceHistory: RaceRecord[];
  lastRaceDate: string | null;
  wordListIndex: number;
  raceWordListIndex: number;
  reminiscenceIndex: number;
  quizAnswered: number;
  quizCorrect: number;
  recentQuizIds: string[];

  // actions
  setName: (name: string) => void;
  setDeviceId: (id: string) => void;
  completeOnboarding: () => void;
  updateSettings: (patch: Partial<Settings>) => void;
  recordSession: (games: GameResult[], recallCorrect: number, recallTotal: number) => number;
  recordRace: (race: Omit<RaceRecord, 'date' | 'formIndex'> & { formIndex: number }) => void;
  recordQuizRound: (correct: number, total: number, usedIds: string[]) => void;
  advanceReminiscence: () => void;
}

const defaultLevels: Record<GameId, number> = {
  ufov: 1,
  start: 1,
  stroop: 1,
  trail: 1,
  relay: 1,
  pairs: 1,
  pattern: 1,
  digits: 1,
};

export function todayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function daysBetween(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000);
}

// Level moves toward keeping the player around 75-80% success (adherence
// guidance from the training literature). Success climbs, struggle steps back.
export function nextLevel(current: number, score: number): number {
  if (score >= 80) return Math.min(10, current + 1);
  if (score < 50) return Math.max(1, current - 1);
  return current;
}

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      name: '',
      deviceId: '',
      onboarded: false,
      createdAt: new Date().toISOString(),
      settings: {
        remindersOn: true,
        reminderHour: 10,
        reminderMinute: 0,
        soundOn: true,
        voiceOn: false,
        textScale: 1.15,
      },
      streak: 0,
      lastSessionDate: null,
      totalSessions: 0,
      points: 0,
      levels: { ...defaultLevels },
      history: [],
      raceHistory: [],
      lastRaceDate: null,
      wordListIndex: 0,
      raceWordListIndex: 0,
      reminiscenceIndex: 0,
      quizAnswered: 0,
      quizCorrect: 0,
      recentQuizIds: [],

      setName: (name) => {
        set({ name });
        scheduleSync();
      },
      setDeviceId: (deviceId) => set({ deviceId }),
      completeOnboarding: () => {
        set({ onboarded: true });
        scheduleSync();
      },
      updateSettings: (patch) => {
        set({ settings: { ...get().settings, ...patch } });
        scheduleSync();
      },

      recordSession: (games, recallCorrect, recallTotal) => {
        const s = get();
        const date = todayKey();
        const gamePts = games.reduce((sum, g) => sum + Math.round(g.score / 5), 0);
        const recallPts = recallCorrect * 4;
        const points = gamePts + recallPts + 10;

        const levels = { ...defaultLevels, ...s.levels };
        for (const g of games) levels[g.id] = nextLevel(levels[g.id] ?? 1, g.score);

        // Forgiving streak: surviving one missed day keeps momentum,
        // which matters more for adherence than strict rules.
        let streak = s.streak;
        if (!s.lastSessionDate) streak = 1;
        else {
          const gap = daysBetween(s.lastSessionDate, date);
          if (gap === 0) streak = Math.max(1, streak);
          else if (gap <= 2) streak += 1;
          else streak = 1;
        }

        const rec: SessionRecord = { date, games, recallCorrect, recallTotal, points };
        const alreadyToday = s.lastSessionDate === date;
        set({
          levels,
          streak,
          lastSessionDate: date,
          totalSessions: s.totalSessions + 1,
          points: s.points + points,
          history: [...s.history.slice(-119), rec],
          wordListIndex: s.wordListIndex + 1,
        });
        void alreadyToday;
        scheduleSync(rec);
        return points;
      },

      recordRace: (race) => {
        const s = get();
        const rec: RaceRecord = { ...race, date: todayKey() };
        set({
          raceHistory: [...s.raceHistory.slice(-51), rec],
          lastRaceDate: rec.date,
          points: s.points + 25,
        });
        scheduleSync();
      },

      recordQuizRound: (correct, total, usedIds) => {
        const s = get();
        set({
          quizAnswered: s.quizAnswered + total,
          quizCorrect: s.quizCorrect + correct,
          points: s.points + correct * 2,
          recentQuizIds: [...s.recentQuizIds, ...usedIds].slice(-160),
        });
        scheduleSync();
      },

      advanceReminiscence: () => set({ reminiscenceIndex: get().reminiscenceIndex + 1 }),
    }),
    {
      name: 'stivos-store-v1',
      version: 2,
      // v2 adds the digits game: fill missing per-game levels on upgrade.
      migrate: (persisted: unknown) => {
        const p = persisted as Partial<State> | undefined;
        if (p && p.levels) p.levels = { ...defaultLevels, ...p.levels };
        return p as State;
      },
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        name: s.name,
        deviceId: s.deviceId,
        onboarded: s.onboarded,
        createdAt: s.createdAt,
        settings: s.settings,
        streak: s.streak,
        lastSessionDate: s.lastSessionDate,
        totalSessions: s.totalSessions,
        points: s.points,
        levels: s.levels,
        history: s.history,
        raceHistory: s.raceHistory,
        lastRaceDate: s.lastRaceDate,
        wordListIndex: s.wordListIndex,
        raceWordListIndex: s.raceWordListIndex,
        reminiscenceIndex: s.reminiscenceIndex,
        quizAnswered: s.quizAnswered,
        quizCorrect: s.quizCorrect,
        recentQuizIds: s.recentQuizIds,
      }),
    }
  )
);

// Medals by lifetime points: bronze, silver, gold, then the laurel wreath.
export const MEDALS = [
  { at: 100, name: 'Χάλκινο Μετάλλιο', icon: 'bronze' as const },
  { at: 300, name: 'Ασημένιο Μετάλλιο', icon: 'silver' as const },
  { at: 700, name: 'Χρυσό Μετάλλιο', icon: 'gold' as const },
  { at: 1500, name: 'Δάφνινο Στεφάνι', icon: 'laurel' as const },
  { at: 3000, name: 'Θρύλος του Στίβου', icon: 'legend' as const },
];

export function currentMedal(points: number) {
  let current = null;
  let next = MEDALS[0];
  for (const m of MEDALS) {
    if (points >= m.at) current = m;
  }
  next = MEDALS.find((m) => points < m.at) ?? MEDALS[MEDALS.length - 1];
  return { current, next };
}

export function raceAvailable(lastRaceDate: string | null): { ok: boolean; daysLeft: number } {
  if (!lastRaceDate) return { ok: true, daysLeft: 0 };
  const gap = daysBetween(lastRaceDate, todayKey());
  if (gap >= 7) return { ok: true, daysLeft: 0 };
  return { ok: false, daysLeft: 7 - gap };
}
