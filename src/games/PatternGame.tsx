// «Το Πρόγραμμα του Προπονητή»: inductive reasoning through number
// series, framed as training plans (the ACTIVE trial's reasoning arm).
import React, { useCallback, useRef, useState } from 'react';
import { View } from 'react-native';
import { colors, space } from '../theme';
import { Body, ChoiceButton, Heading, Spacer } from '../components/ui';
import { FeedbackFlash, GameIntro, ProgressDots } from '../components/GameShell';
import { buzz, play } from '../sound';
import type { GameComponentProps } from './types';

const TRIALS = 10;

interface Puzzle {
  shown: string[];
  answer: number;
  choices: number[];
  hint: string;
}

function makePuzzle(level: number): Puzzle {
  const kind =
    level <= 2
      ? 'asc'
      : level <= 4
        ? Math.random() < 0.5
          ? 'asc'
          : 'desc'
        : (['asc', 'desc', 'alt', 'double'] as const)[Math.floor(Math.random() * (level >= 6 ? 4 : 3))];

  const steps = [5, 10, 25, 50, 100, 200];
  const k = steps[Math.floor(Math.random() * Math.min(steps.length, 2 + level))];
  let seq: number[] = [];
  let hint = '';

  if (kind === 'asc') {
    const start = k * (1 + Math.floor(Math.random() * 4));
    seq = [0, 1, 2, 3].map((i) => start + i * k);
    hint = 'Ανεβαίνει σταθερά, σαν σειρές στην προπόνηση.';
  } else if (kind === 'desc') {
    const start = k * (5 + Math.floor(Math.random() * 4));
    seq = [0, 1, 2, 3].map((i) => start - i * k);
    hint = 'Κατεβαίνει σταθερά, σαν χαλάρωμα μετά τις σειρές.';
  } else if (kind === 'alt') {
    const a = k;
    const b = Math.max(5, Math.round(k / 2 / 5) * 5);
    const start = k * 2;
    seq = [start, start + a, start + a + b, start + a + b + a];
    hint = 'Μια μεγάλο βήμα, μια μικρό, εναλλάξ.';
  } else {
    const start = [2, 3, 5][Math.floor(Math.random() * 3)];
    seq = [start, start * 2, start * 4, start * 8];
    hint = 'Κάθε φορά διπλασιάζεται.';
  }

  const next =
    kind === 'asc'
      ? seq[3] + k
      : kind === 'desc'
        ? seq[3] - k
        : kind === 'double'
          ? seq[3] * 2
          : seq[3] + Math.max(5, Math.round(k / 2 / 5) * 5);

  const wrongs = new Set<number>();
  while (wrongs.size < 2) {
    const off = [k, Math.round(k / 2), k * 2, 5, 10][Math.floor(Math.random() * 5)];
    const w = next + (Math.random() < 0.5 ? -off : off);
    if (w !== next && w > 0) wrongs.add(w);
  }
  return {
    shown: seq.map(String),
    answer: next,
    choices: [next, ...wrongs].sort(() => Math.random() - 0.5),
    hint,
  };
}

export function PatternGame({ level, onDone }: GameComponentProps) {
  const [phase, setPhase] = useState<'intro' | 'play' | 'feedback'>('intro');
  const [ix, setIx] = useState(0);
  const [puzzle, setPuzzle] = useState<Puzzle>(() => makePuzzle(level));
  const [flash, setFlash] = useState<'correct' | 'wrong' | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const correct = useRef(0);

  const answer = useCallback(
    (n: number) => {
      if (phase !== 'play') return;
      const ok = n === puzzle.answer;
      setPicked(n);
      if (ok) {
        correct.current += 1;
        buzz('success');
        play('success');
      } else {
        buzz('error');
      }
      setFlash(ok ? 'correct' : 'wrong');
      setPhase('feedback');
      setTimeout(() => {
        setFlash(null);
        setPicked(null);
        if (ix + 1 >= TRIALS) {
          onDone({ score: Math.round((correct.current / TRIALS) * 100) });
        } else {
          setPuzzle(makePuzzle(level));
          setIx(ix + 1);
          setPhase('play');
        }
      }, 950);
    },
    [phase, puzzle, ix, level, onDone]
  );

  if (phase === 'intro') {
    return (
      <GameIntro
        title="Το Πρόγραμμα του Προπονητή"
        emoji="📋"
        instructions={
          'Ο προπονητής γράφει το πρόγραμμα, αλλά λείπει το τελευταίο νούμερο!\n\nΒρες το μοτίβο και διάλεξε ποιο νούμερο συνεχίζει τη σειρά.'
        }
        onStart={() => setPhase('play')}
      />
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <ProgressDots current={ix + (phase === 'feedback' ? 1 : 0)} total={TRIALS} />
      <Spacer h={space.xl} />
      <Body size="h3" center color={colors.inkSoft}>
        Ποιο νούμερο συνεχίζει τη σειρά;
      </Body>
      <Spacer h={space.m} />
      <Heading size="h1" center>
        {puzzle.shown.join('  ·  ')}  ·  ;
      </Heading>
      {phase === 'feedback' && (
        <>
          <Spacer h={space.s} />
          <Body size="body" center color={colors.amber}>
            {puzzle.hint}
          </Body>
        </>
      )}
      <Spacer h={space.xl} />
      <View style={{ gap: 12 }}>
        {puzzle.choices.map((c) => (
          <ChoiceButton
            key={c}
            label={String(c)}
            disabled={phase !== 'play'}
            state={
              phase === 'feedback' && c === puzzle.answer
                ? 'correct'
                : phase === 'feedback' && c === picked
                  ? 'wrong'
                  : 'idle'
            }
            onPress={() => answer(c)}
          />
        ))}
      </View>
      <FeedbackFlash state={flash} />
    </View>
  );
}
