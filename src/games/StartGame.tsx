// «Η Εκκίνηση»: reaction time + response inhibition (go / no-go).
// Wait through «Στις θέσεις σας... Έτοιμοι...», tap on ΠΑΜΕ!,
// and DON'T tap on a false start.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, space } from '../theme';
import { Body, Spacer, useT } from '../components/ui';
import { GameIntro, ProgressDots } from '../components/GameShell';
import { buzz, play } from '../sound';
import type { GameComponentProps } from './types';

type Phase = 'intro' | 'ready' | 'set' | 'go' | 'falseStart' | 'result' | 'between';

export function StartGame({ level, race, onDone }: GameComponentProps) {
  const t = useT();
  const trials = race ? 5 : 7;
  const falseProb = race ? 0 : level >= 6 ? 0.3 : level >= 3 ? 0.22 : 0;

  const [phase, setPhase] = useState<Phase>('intro');
  const [trialIx, setTrialIx] = useState(0);
  const [message, setMessage] = useState('');
  const [msgColor, setMsgColor] = useState<string>(colors.ink);

  const goAt = useRef(0);
  const rts = useRef<number[]>([]);
  const errors = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(fn, ms);
  }, []);

  const finish = useCallback(() => {
    const sorted = [...rts.current].sort((a, b) => a - b);
    const median = sorted.length
      ? sorted[Math.floor(sorted.length / 2)]
      : 1200;
    const goodRt = 620 - level * 20;
    const raw = 100 - Math.max(0, median - goodRt) / 6 - errors.current * 12;
    const score = Math.round(Math.max(0, Math.min(100, raw)));
    onDone({ score, detail: { medianMs: Math.round(median), errors: errors.current } });
  }, [level, onDone]);

  const nextTrial = useCallback(
    (ix: number) => {
      if (ix >= trials) {
        finish();
        return;
      }
      setTrialIx(ix);
      setPhase('ready');
      setMessage('Στις θέσεις σας...');
      setMsgColor(colors.ink);
      schedule(() => {
        setPhase('set');
        setMessage('Έτοιμοι...');
        const wait = 1200 + Math.random() * 2300;
        schedule(() => {
          if (Math.random() < falseProb) {
            setPhase('falseStart');
            setMessage('ΣΤΟΠ! Λάθος εκκίνηση!');
            setMsgColor(colors.bad);
            buzz('error');
            // Holding still for 1.6s counts as a correct inhibition.
            schedule(() => {
              setPhase('between');
              setMessage('Μπράβο, κρατήθηκες!');
              setMsgColor(colors.good);
              play('success');
              schedule(() => nextTrial(ix + 1), 1100);
            }, 1600);
          } else {
            goAt.current = Date.now();
            setPhase('go');
            setMessage('ΠΑΜΕ!');
            setMsgColor(colors.white);
            play('gun');
          }
        }, wait);
      }, 1100);
    },
    [trials, falseProb, finish, schedule]
  );

  const onTap = useCallback(() => {
    if (phase === 'set' || phase === 'ready') {
      errors.current += 1;
      setPhase('between');
      setMessage('Πολύ νωρίς! Περίμενε το ΠΑΜΕ!');
      setMsgColor(colors.bad);
      buzz('error');
      schedule(() => nextTrial(trialIx + 1), 1400);
    } else if (phase === 'falseStart') {
      errors.current += 1;
      setPhase('between');
      setMessage('Ήταν λάθος εκκίνηση! Δεν πατάμε στο ΣΤΟΠ.');
      setMsgColor(colors.bad);
      buzz('error');
      schedule(() => nextTrial(trialIx + 1), 1500);
    } else if (phase === 'go') {
      const rt = Date.now() - goAt.current;
      rts.current.push(rt);
      setPhase('between');
      setMessage(`${(rt / 1000).toFixed(2)} δευτερόλεπτα!`);
      setMsgColor(rt < 500 ? colors.good : colors.ink);
      buzz('success');
      schedule(() => nextTrial(trialIx + 1), 1200);
    }
  }, [phase, trialIx, nextTrial, schedule]);

  if (phase === 'intro') {
    return (
      <GameIntro
        title="Η Εκκίνηση"
        emoji="🏁"
        instructions={
          'Περίμενε το «Έτοιμοι...» και μόλις δεις το πράσινο ΠΑΜΕ! χτύπα την οθόνη όσο πιο γρήγορα μπορείς.\n\nΠροσοχή: αν δεις κόκκινο ΣΤΟΠ, είναι λάθος εκκίνηση. Μην πατήσεις!'
        }
        onStart={() => nextTrial(0)}
      />
    );
  }

  const bg =
    phase === 'go'
      ? colors.good
      : phase === 'falseStart'
        ? colors.badSoft
        : colors.card;

  return (
    <View style={{ flex: 1 }}>
      <ProgressDots current={trialIx} total={trials} />
      <Spacer h={space.m} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Πίστα εκκίνησης"
        onPress={onTap}
        style={[styles.arena, { backgroundColor: bg }]}
      >
        <Text style={{ fontSize: phase === 'go' ? 32 : 40 }}>
          {phase === 'go' ? '🏃💨' : phase === 'falseStart' ? '🚫' : '🏃'}
        </Text>
        <Spacer h={space.m} />
        <Text
          style={{
            fontSize: phase === 'go' ? t.display + 10 : t.h1,
            fontWeight: '800',
            color: msgColor,
            textAlign: 'center',
          }}
        >
          {message}
        </Text>
      </Pressable>
      <Spacer h={space.m} />
      <Body size="small" center color={colors.inkSoft}>
        Χτύπα την οθόνη μόνο στο πράσινο ΠΑΜΕ!
      </Body>
    </View>
  );
}

const styles = StyleSheet.create({
  arena: {
    flex: 1,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.l,
    minHeight: 360,
  },
});
