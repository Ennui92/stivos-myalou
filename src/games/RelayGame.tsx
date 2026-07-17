// «Οι Ολυμπιακοί Κύκλοι»: visuospatial sequence memory (Corsi-style).
// Numbered circles in the Olympic colours light up one by one;
// repeat the order. Three cues per circle: position, colour, number.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, space } from '../theme';
import { Body, Spacer, useT } from '../components/ui';
import { GameIntro, ProgressDots } from '../components/GameShell';
import { buzz, play } from '../sound';
import type { GameComponentProps } from './types';

const ROUNDS = 5;
// Olympic ring colours (plus purple when a sixth circle is needed).
const RING_COLORS = ['#0081C8', '#FCB131', '#231f1a', '#00A651', '#EE334E', '#8E44AD'];

type Phase = 'intro' | 'watch' | 'repeat' | 'between';

export function RelayGame({ level, onDone }: GameComponentProps) {
  const t = useT();
  const circles = level >= 8 ? 6 : level >= 5 ? 5 : 4;
  const baseLen = 2 + Math.ceil(level / 3);

  const [phase, setPhase] = useState<Phase>('intro');
  const [round, setRound] = useState(0);
  const [lit, setLit] = useState<number | null>(null);
  const [tapped, setTapped] = useState(0);
  const [note, setNote] = useState('');

  const seq = useRef<number[]>([]);
  const scoreAcc = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  }, []);

  const playRound = useCallback(
    (r: number) => {
      setRound(r);
      setTapped(0);
      setNote('Κοίτα προσεκτικά τη σειρά!');
      setPhase('watch');
      const len = baseLen + r;
      const s: number[] = [];
      for (let i = 0; i < len; i++) {
        let next = Math.floor(Math.random() * circles);
        // Avoid immediate repeats so the pattern reads clearly.
        if (s.length && next === s[s.length - 1]) next = (next + 1) % circles;
        s.push(next);
      }
      seq.current = s;
      s.forEach((c, i) => {
        later(() => {
          setLit(c);
          play('tap');
        }, 500 + i * 900);
        later(() => setLit(null), 500 + i * 900 + 650);
      });
      later(() => {
        setPhase('repeat');
        setNote('Σειρά σου! Πάτα τους κύκλους με τη σειρά που άναψαν.');
      }, 500 + s.length * 900 + 200);
    },
    [baseLen, circles, later]
  );

  const endRound = useCallback(
    (fracCorrect: number, r: number) => {
      scoreAcc.current += fracCorrect;
      setPhase('between');
      setNote(
        fracCorrect >= 1
          ? 'Τέλεια! Όλη η σειρά σωστή!'
          : fracCorrect >= 0.5
            ? 'Σχεδόν! Συνεχίζουμε.'
            : 'Δεν πειράζει, πάμε στην επόμενη.'
      );
      if (fracCorrect >= 1) {
        play('success');
        buzz('success');
      } else {
        buzz('error');
      }
      later(() => {
        if (r + 1 >= ROUNDS) {
          const score = Math.round((scoreAcc.current / ROUNDS) * 100);
          onDone({ score });
        } else {
          playRound(r + 1);
        }
      }, 1400);
    },
    [onDone, playRound, later]
  );

  const tapCircle = useCallback(
    (c: number) => {
      if (phase !== 'repeat') return;
      const expected = seq.current[tapped];
      if (c === expected) {
        buzz('tap');
        play('tap');
        setLit(c);
        later(() => setLit(null), 250);
        const nextTapped = tapped + 1;
        setTapped(nextTapped);
        if (nextTapped >= seq.current.length) endRound(1, round);
      } else {
        endRound(tapped / seq.current.length, round);
      }
    },
    [phase, tapped, round, endRound, later]
  );

  if (phase === 'intro') {
    return (
      <GameIntro
        title="Οι Ολυμπιακοί Κύκλοι"
        emoji="🎯"
        instructions={
          'Οι κύκλοι θα ανάψουν ένας ένας, με τη σειρά.\n\nΘυμήσου τη σειρά και μετά πάτησέ τους εσύ, με την ΙΔΙΑ σειρά.\n\nΣε κάθε γύρο η σειρά μεγαλώνει!'
        }
        onStart={() => playRound(0)}
      />
    );
  }

  const size = circles <= 4 ? 118 : 104;

  return (
    <View style={{ flex: 1 }}>
      <ProgressDots current={round + (phase === 'between' ? 1 : 0)} total={ROUNDS} />
      <Spacer h={space.s} />
      <Body size="h3" center bold color={phase === 'watch' ? colors.amber : colors.ink}>
        {note}
      </Body>
      <Spacer h={space.m} />
      <View style={styles.grid}>
        {Array.from({ length: circles }, (_, i) => {
          const isLit = lit === i;
          const ring = RING_COLORS[i];
          return (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={`Κύκλος ${i + 1}`}
              onPress={() => tapCircle(i)}
              style={[
                styles.circle,
                {
                  width: size,
                  height: size,
                  borderRadius: size / 2,
                  borderColor: ring,
                  backgroundColor: isLit ? ring : colors.white,
                  transform: [{ scale: isLit ? 1.08 : 1 }],
                },
              ]}
            >
              <Text
                style={{
                  fontSize: t.h1,
                  fontWeight: '800',
                  color: isLit ? colors.white : ring,
                }}
              >
                {i + 1}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {phase === 'repeat' && (
        <Body size="body" center color={colors.inkSoft}>
          Πάτησες {tapped} από {seq.current.length}
        </Body>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 18,
    alignItems: 'center',
    justifyContent: 'center',
    alignContent: 'center',
  },
  circle: {
    borderWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
