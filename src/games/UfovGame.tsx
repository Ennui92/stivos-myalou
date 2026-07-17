// «Το Νούμερο του Νικητή»: useful-field-of-view training.
// A bib number flashes in the centre while a runner appears at the edge.
// Adaptive exposure time. This paradigm (ACTIVE trial, speed training)
// showed a 29% lower 10-year dementia risk (Edwards 2017).
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, space } from '../theme';
import { Body, ChoiceButton, Spacer, useT } from '../components/ui';
import { FeedbackFlash, GameIntro, ProgressDots } from '../components/GameShell';
import { Runner } from '../components/Laurel';
import { buzz, play } from '../sound';
import type { GameComponentProps } from './types';

const TRIALS = 8;
const FIELD_H = 380;

type Phase = 'intro' | 'fixation' | 'stimulus' | 'askNumber' | 'askPosition' | 'feedback';

interface Trial {
  number: string;
  posIndex: number;
  numberChoices: string[];
}

function makeTrial(level: number, positions: number): Trial {
  const twoDigits = level >= 4;
  const n = twoDigits ? 10 + Math.floor(Math.random() * 80) : 1 + Math.floor(Math.random() * 9);
  const number = String(n);
  const choices = new Set<string>([number]);
  const maxN = twoDigits ? 89 : 9;
  while (choices.size < 4) {
    const delta = Math.ceil(Math.random() * (twoDigits ? 9 : 4));
    let alt = n + (Math.random() < 0.5 ? -delta : delta);
    // Wrong options stay in the same digit range as the flashed number.
    if (alt < 1) alt = n + delta;
    if (alt > maxN) alt = n - delta;
    if (alt < 1 || alt > maxN || alt === n) continue;
    choices.add(String(alt));
  }
  return {
    number,
    posIndex: Math.floor(Math.random() * positions),
    numberChoices: [...choices].sort(() => Math.random() - 0.5),
  };
}

export function UfovGame({ level, race, onDone }: GameComponentProps) {
  const t = useT();
  const positions = race ? 8 : level >= 5 ? 8 : 6;
  const startExposure = race ? 700 : Math.max(200, 950 - (level - 1) * 85);

  const [phase, setPhase] = useState<Phase>('intro');
  const [trialIx, setTrialIx] = useState(0);
  const [trial, setTrial] = useState<Trial>(() => makeTrial(level, positions));
  const [exposure, setExposure] = useState(startExposure);
  const [flash, setFlash] = useState<'correct' | 'wrong' | null>(null);

  const numberOk = useRef(false);
  const stats = useRef({ correct: 0, total: 0, bestExposure: startExposure });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(fn, ms);
  }, []);

  const startTrial = useCallback(
    (ix: number, exp: number) => {
      setTrial(makeTrial(level, positions));
      setTrialIx(ix);
      setPhase('fixation');
      schedule(() => {
        setPhase('stimulus');
        schedule(() => setPhase('askNumber'), exp);
      }, 700);
    },
    [level, positions, schedule]
  );

  const finishTrial = useCallback(
    (posOk: boolean) => {
      const bothOk = numberOk.current && posOk;
      stats.current.total += 1;
      if (numberOk.current) stats.current.correct += 1;
      if (posOk) stats.current.correct += 1;

      let nextExp = exposure;
      if (bothOk) {
        nextExp = Math.max(150, exposure - 60);
        stats.current.bestExposure = Math.min(stats.current.bestExposure, exposure);
        buzz('success');
        play('success');
      } else {
        nextExp = Math.min(1100, exposure + 70);
        buzz('error');
      }
      setExposure(nextExp);
      setFlash(bothOk ? 'correct' : 'wrong');
      setPhase('feedback');
      schedule(() => {
        setFlash(null);
        if (trialIx + 1 >= TRIALS) {
          const score = Math.round((stats.current.correct / (TRIALS * 2)) * 100);
          onDone({ score, detail: { bestExposureMs: stats.current.bestExposure } });
        } else {
          startTrial(trialIx + 1, nextExp);
        }
      }, 900);
    },
    [exposure, trialIx, onDone, schedule, startTrial]
  );

  if (phase === 'intro') {
    return (
      <GameIntro
        title="Το Νούμερο του Νικητή"
        emoji="👁️"
        instructions={
          'Θα δεις για μια στιγμή ένα νούμερο στο κέντρο και έναν δρομέα στην άκρη.\n\nΜετά θα σε ρωτήσω: ποιο ήταν το νούμερο και πού ήταν ο δρομέας.\n\nΚοίτα στο κέντρο!'
        }
        onStart={() => startTrial(0, startExposure)}
      />
    );
  }

  // Peripheral position dots around an ellipse.
  const posElems = Array.from({ length: positions }, (_, i) => {
    const a = (i / positions) * Math.PI * 2 - Math.PI / 2;
    const left = 50 + 41 * Math.cos(a);
    const top = 50 + 40 * Math.sin(a);
    return { i, left, top };
  });

  return (
    <View style={{ flex: 1 }}>
      <ProgressDots current={trialIx + (phase === 'feedback' ? 1 : 0)} total={TRIALS} />
      <Spacer h={space.m} />

      {(phase === 'fixation' || phase === 'stimulus') && (
        <View style={[styles.field, { height: FIELD_H }]}>
          {phase === 'stimulus' &&
            posElems.map((p) =>
              p.i === trial.posIndex ? (
                <View
                  key={p.i}
                  style={[styles.posDot, { left: `${p.left}%`, top: `${p.top}%` }]}
                >
                  <Runner size={44} color={colors.blue} />
                </View>
              ) : null
            )}
          <View style={styles.centerWrap} pointerEvents="none">
            {phase === 'fixation' ? (
              <Text style={{ fontSize: t.display, color: colors.inkSoft }}>+</Text>
            ) : (
              <View style={styles.bib}>
                <Text style={{ fontSize: t.display + 8, fontWeight: '800', color: colors.ink }}>
                  {trial.number}
                </Text>
              </View>
            )}
          </View>
        </View>
      )}

      {phase === 'askNumber' && (
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <Body size="h2" center bold>
            Ποιο νούμερο είδες;
          </Body>
          <Spacer h={space.l} />
          <View style={styles.choiceGrid}>
            {trial.numberChoices.map((c) => (
              <View key={c} style={{ width: '47%' }}>
                <ChoiceButton
                  label={c}
                  height={84}
                  onPress={() => {
                    numberOk.current = c === trial.number;
                    setPhase('askPosition');
                  }}
                />
              </View>
            ))}
          </View>
        </View>
      )}

      {phase === 'askPosition' && (
        <View style={{ flex: 1 }}>
          <Body size="h2" center bold>
            Πού ήταν ο δρομέας;
          </Body>
          <Body size="body" center color={colors.inkSoft}>
            Πάτησε τη θέση του.
          </Body>
          <Spacer h={space.s} />
          <View style={[styles.field, { height: FIELD_H - 40 }]}>
            {posElems.map((p) => (
              <Pressable
                key={p.i}
                accessibilityRole="button"
                accessibilityLabel={`Θέση ${p.i + 1}`}
                onPress={() => finishTrial(p.i === trial.posIndex)}
                style={[styles.posTarget, { left: `${p.left}%`, top: `${p.top}%` }]}
              >
                <View style={styles.posCircle} />
              </Pressable>
            ))}
            <View style={styles.centerWrap} pointerEvents="none">
              <Text style={{ fontSize: t.h1, color: colors.inkSoft }}>+</Text>
            </View>
          </View>
        </View>
      )}

      {phase === 'feedback' && <View style={{ flex: 1 }} />}
      <FeedbackFlash state={flash} />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    backgroundColor: colors.trackSoft,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  centerWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bib: {
    backgroundColor: colors.white,
    borderWidth: 3,
    borderColor: colors.ink,
    borderRadius: 14,
    paddingHorizontal: 22,
    paddingVertical: 8,
  },
  posDot: {
    position: 'absolute',
    marginLeft: -24,
    marginTop: -24,
  },
  posTarget: {
    position: 'absolute',
    marginLeft: -34,
    marginTop: -34,
    width: 68,
    height: 68,
    alignItems: 'center',
    justifyContent: 'center',
  },
  posCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.white,
    borderWidth: 3,
    borderColor: colors.blue,
  },
  choiceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
  },
});
