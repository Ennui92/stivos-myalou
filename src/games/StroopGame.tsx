// «Τα Χρώματα των Ομάδων»: Stroop interference. Tap the ink colour,
// not the word. Executive function and inhibition practice.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, space, stroopColors } from '../theme';
import { Body, Spacer, useT } from '../components/ui';
import { FeedbackFlash, GameIntro, ProgressDots } from '../components/GameShell';
import { buzz, play } from '../sound';
import type { GameComponentProps } from './types';

const WORDS = Object.keys(stroopColors);
const TRIALS = 12;

interface Trial {
  word: string;
  ink: string; // key into stroopColors
}

function makeTrial(level: number): Trial {
  const word = WORDS[Math.floor(Math.random() * WORDS.length)];
  const congruentProb = Math.max(0.15, 0.85 - level * 0.09);
  if (Math.random() < congruentProb) return { word, ink: word };
  const others = WORDS.filter((w) => w !== word);
  return { word, ink: others[Math.floor(Math.random() * others.length)] };
}

export function StroopGame({ level, onDone }: GameComponentProps) {
  const t = useT();
  const timeLimitMs = level >= 3 ? Math.max(2600, 6200 - level * 380) : 0;

  const [phase, setPhase] = useState<'intro' | 'play' | 'feedback'>('intro');
  const [trialIx, setTrialIx] = useState(0);
  const [trial, setTrial] = useState<Trial>(() => makeTrial(level));
  const [flash, setFlash] = useState<'correct' | 'wrong' | null>(null);

  const stats = useRef({ correct: 0, fastBonus: 0 });
  const shownAt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const deadline = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      if (deadline.current) clearTimeout(deadline.current);
    },
    []
  );

  const showTrial = useCallback(
    (ix: number) => {
      setTrialIx(ix);
      setTrial(makeTrial(level));
      setPhase('play');
      shownAt.current = Date.now();
      if (timeLimitMs > 0) {
        if (deadline.current) clearTimeout(deadline.current);
        deadline.current = setTimeout(() => answer(null, ix), timeLimitMs);
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [level, timeLimitMs]
  );

  const answer = useCallback(
    (picked: string | null, ix: number) => {
      if (deadline.current) clearTimeout(deadline.current);
      const ok = picked === trialRef.current.ink;
      if (ok) {
        stats.current.correct += 1;
        if (Date.now() - shownAt.current < 2000) stats.current.fastBonus += 1;
        buzz('success');
        play('success');
      } else {
        buzz('error');
      }
      setFlash(ok ? 'correct' : 'wrong');
      setPhase('feedback');
      timer.current = setTimeout(() => {
        setFlash(null);
        if (ix + 1 >= TRIALS) {
          const score = Math.round(
            Math.min(100, (stats.current.correct / TRIALS) * 90 + stats.current.fastBonus)
          );
          onDone({ score, detail: { correct: stats.current.correct } });
        } else {
          showTrial(ix + 1);
        }
      }, 750);
    },
    [onDone, showTrial]
  );

  // Keep latest trial visible to the deadline timeout.
  const trialRef = useRef(trial);
  trialRef.current = trial;

  if (phase === 'intro') {
    return (
      <GameIntro
        title="Τα Χρώματα"
        emoji="🎨"
        instructions={
          'Θα δεις μια λέξη γραμμένη με χρώμα.\n\nΠάτα το κουμπί με το ΧΡΩΜΑ ΤΩΝ ΓΡΑΜΜΑΤΩΝ, όχι αυτό που λέει η λέξη!\n\nΠαράδειγμα: αν η λέξη ΜΠΛΕ είναι γραμμένη με κόκκινα γράμματα, πάτα το ΚΟΚΚΙΝΟ.'
        }
        onStart={() => showTrial(0)}
      />
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <ProgressDots current={trialIx + (phase === 'feedback' ? 1 : 0)} total={TRIALS} />
      <View style={styles.wordWrap}>
        <Text
          accessibilityLabel="Λέξη με χρώμα"
          style={{
            fontSize: t.display + 12,
            fontWeight: '800',
            color: stroopColors[trial.ink],
          }}
        >
          {trial.word}
        </Text>
      </View>
      <Body size="body" center color={colors.inkSoft}>
        Ποιο είναι το χρώμα των γραμμάτων;
      </Body>
      <Spacer h={space.m} />
      <View style={styles.grid}>
        {WORDS.map((w) => (
          <Pressable
            key={w}
            accessibilityRole="button"
            accessibilityLabel={`Χρώμα ${w}`}
            disabled={phase !== 'play'}
            onPress={() => answer(w, trialIx)}
            style={({ pressed }) => [
              styles.colorBtn,
              { backgroundColor: stroopColors[w], opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Text style={{ color: '#fff', fontSize: t.h3, fontWeight: '700' }}>{w}</Text>
          </Pressable>
        ))}
      </View>
      <FeedbackFlash state={flash} />
    </View>
  );
}

const styles = StyleSheet.create({
  wordWrap: {
    height: 170,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    justifyContent: 'center',
  },
  colorBtn: {
    width: '46%',
    minHeight: 84,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
