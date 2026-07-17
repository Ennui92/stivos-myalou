// «Τα Νούμερα Ανάποδα»: backward digit span, a classic working-memory
// task (WAIS/MoCA family). The timekeeper calls out numbers one by one;
// repeat them in REVERSE order on the keypad.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, space } from '../theme';
import { Body, Spacer, useT } from '../components/ui';
import { GameIntro, ProgressDots } from '../components/GameShell';
import { buzz, play } from '../sound';
import type { GameComponentProps } from './types';

const ROUNDS = 5;

type Phase = 'intro' | 'watch' | 'input' | 'between';

function makeSequence(len: number): number[] {
  const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5);
  return pool.slice(0, len);
}

export function DigitsGame({ level, onDone }: GameComponentProps) {
  const t = useT();
  const seqLen = 3 + Math.floor((level - 1) / 3); // 3 to 6 digits

  const [phase, setPhase] = useState<Phase>('intro');
  const [round, setRound] = useState(0);
  const [shown, setShown] = useState<number | null>(null);
  const [entered, setEntered] = useState<number[]>([]);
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
      setEntered([]);
      setNote('Κοίτα τα νούμερα!');
      setPhase('watch');
      const s = makeSequence(seqLen);
      seq.current = s;
      s.forEach((d, i) => {
        later(() => {
          setShown(d);
          play('tap');
        }, 600 + i * 1000);
        later(() => setShown(null), 600 + i * 1000 + 750);
      });
      later(() => {
        setPhase('input');
        setNote('Πάτα τα ΑΝΑΠΟΔΑ: από το τελευταίο στο πρώτο!');
      }, 600 + s.length * 1000 + 200);
    },
    [seqLen, later]
  );

  const endRound = useCallback(
    (fracCorrect: number, r: number) => {
      scoreAcc.current += fracCorrect;
      setPhase('between');
      setNote(
        fracCorrect >= 1
          ? 'Τέλεια! Ανάποδα και σωστά!'
          : `Η σωστή σειρά ήταν: ${[...seq.current].reverse().join(' ')}`
      );
      if (fracCorrect >= 1) {
        play('success');
        buzz('success');
      } else {
        buzz('error');
      }
      later(() => {
        if (r + 1 >= ROUNDS) {
          onDone({ score: Math.round((scoreAcc.current / ROUNDS) * 100) });
        } else {
          playRound(r + 1);
        }
      }, 1800);
    },
    [onDone, playRound, later]
  );

  const tapDigit = useCallback(
    (d: number) => {
      if (phase !== 'input') return;
      const ix = entered.length;
      const expected = seq.current[seq.current.length - 1 - ix];
      if (d === expected) {
        buzz('tap');
        play('tap');
        const next = [...entered, d];
        setEntered(next);
        if (next.length >= seq.current.length) endRound(1, round);
      } else {
        endRound(entered.length / seq.current.length, round);
      }
    },
    [phase, entered, round, endRound]
  );

  if (phase === 'intro') {
    return (
      <GameIntro
        title="Τα Νούμερα Ανάποδα"
        emoji="⏱️"
        instructions={
          'Ο χρονομέτρης δείχνει νούμερα, ένα ένα.\n\nΘυμήσου τα και πάτησέ τα ΑΝΑΠΟΔΑ: πρώτα το τελευταίο, μετά το προηγούμενο, μέχρι το πρώτο.\n\nΠαράδειγμα: αν δεις 3, 8 πατάς 8, 3.'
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

      <View style={styles.stage}>
        {phase === 'watch' && (
          <Text style={{ fontSize: t.display + 34, fontWeight: '800', color: colors.blue }}>
            {shown ?? ''}
          </Text>
        )}
        {(phase === 'input' || phase === 'between') && (
          <Text style={{ fontSize: t.display, fontWeight: '800', color: colors.ink, letterSpacing: 6 }}>
            {entered.join(' ')}
            {phase === 'input' && entered.length < seq.current.length ? ' _' : ''}
          </Text>
        )}
      </View>

      <View style={styles.pad}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
          <Pressable
            key={d}
            accessibilityRole="button"
            accessibilityLabel={`Ψηφίο ${d}`}
            disabled={phase !== 'input'}
            onPress={() => tapDigit(d)}
            style={({ pressed }) => [
              styles.key,
              { opacity: phase === 'input' ? (pressed ? 0.7 : 1) : 0.35 },
            ]}
          >
            <Text style={{ fontSize: t.h1, fontWeight: '700', color: colors.ink }}>{d}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
    paddingBottom: space.m,
  },
  key: {
    width: '29%',
    minHeight: 72,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
