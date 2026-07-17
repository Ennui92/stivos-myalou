// «Η Σκυταλοδρομία»: visuospatial sequence memory (Corsi-style).
// Watch the baton pass through the lanes, then repeat the order.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, space } from '../theme';
import { Body, Spacer, useT } from '../components/ui';
import { GameIntro, ProgressDots } from '../components/GameShell';
import { Runner } from '../components/Laurel';
import { buzz, play } from '../sound';
import type { GameComponentProps } from './types';

const ROUNDS = 5;
const LANE_COLORS = ['#1d4e89', '#c1553a', '#4a7c59', '#d97706', '#7b5ea7', '#2a8f9d'];

type Phase = 'intro' | 'watch' | 'repeat' | 'between';

export function RelayGame({ level, onDone }: GameComponentProps) {
  const t = useT();
  const lanes = level >= 8 ? 6 : level >= 5 ? 5 : 4;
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
      setNote('Κοίτα προσεκτικά!');
      setPhase('watch');
      const len = baseLen + r;
      const s: number[] = [];
      for (let i = 0; i < len; i++) {
        let next = Math.floor(Math.random() * lanes);
        // Avoid immediate repeats so the pattern reads clearly.
        if (s.length && next === s[s.length - 1]) next = (next + 1) % lanes;
        s.push(next);
      }
      seq.current = s;
      s.forEach((lane, i) => {
        later(() => {
          setLit(lane);
          play('tap');
        }, 500 + i * 850);
        later(() => setLit(null), 500 + i * 850 + 600);
      });
      later(() => {
        setPhase('repeat');
        setNote('Σειρά σου! Με την ίδια σειρά.');
      }, 500 + s.length * 850 + 200);
    },
    [baseLen, lanes, later]
  );

  const endRound = useCallback(
    (fracCorrect: number, r: number) => {
      scoreAcc.current += fracCorrect;
      setPhase('between');
      setNote(
        fracCorrect >= 1
          ? 'Τέλεια σκυταλοδρομία!'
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

  const tapLane = useCallback(
    (lane: number) => {
      if (phase !== 'repeat') return;
      const expected = seq.current[tapped];
      if (lane === expected) {
        buzz('tap');
        play('tap');
        setLit(lane);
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
        title="Η Σκυταλοδρομία"
        emoji="🏅"
        instructions={
          'Οι διάδρομοι θα ανάβουν ένας ένας, με τη σειρά που περνά η σκυτάλη.\n\nΜετά, πάτησέ τους εσύ με την ΙΔΙΑ σειρά.\n\nΗ σκυτάλη μεγαλώνει σε κάθε γύρο!'
        }
        onStart={() => playRound(0)}
      />
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <ProgressDots current={round + (phase === 'between' ? 1 : 0)} total={ROUNDS} />
      <Spacer h={space.s} />
      <Body size="h3" center bold color={phase === 'watch' ? colors.amber : colors.ink}>
        {note}
      </Body>
      <Spacer h={space.m} />
      <View style={styles.lanesWrap}>
        {Array.from({ length: lanes }, (_, i) => (
          <Pressable
            key={i}
            accessibilityRole="button"
            accessibilityLabel={`Διάδρομος ${i + 1}`}
            onPress={() => tapLane(i)}
            style={[
              styles.lane,
              {
                backgroundColor: lit === i ? LANE_COLORS[i] : colors.white,
                borderColor: LANE_COLORS[i],
              },
            ]}
          >
            <Runner size={40} color={lit === i ? colors.white : LANE_COLORS[i]} />
            <Text
              style={{
                fontSize: t.h2,
                fontWeight: '800',
                color: lit === i ? colors.white : LANE_COLORS[i],
              }}
            >
              {i + 1}
            </Text>
          </Pressable>
        ))}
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
  lanesWrap: {
    flex: 1,
    gap: 12,
    justifyContent: 'center',
  },
  lane: {
    minHeight: 72,
    borderRadius: 16,
    borderWidth: 3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
});
