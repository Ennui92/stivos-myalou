// «Τα Ζευγάρια»: paired-associate learning WITH strategy coaching
// (imagery/story mnemonics; the evidence supports teaching strategies,
// Belleville et al.). Novel random pairs every session.
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { colors, space } from '../theme';
import { Body, BigButton, Card, ChoiceButton, Heading, Spacer } from '../components/ui';
import { FeedbackFlash, GameIntro, ProgressDots } from '../components/GameShell';
import { MEMORY_TIPS, pick } from '../content/coach';
import { PAIR_BANK } from '../content/wordLists';
import { buzz, play } from '../sound';
import type { GameComponentProps } from './types';

interface Pair {
  left: string;
  right: string;
}

function makePairs(n: number): { pairs: Pair[]; distractors: string[] } {
  const shuffled = [...PAIR_BANK].sort(() => Math.random() - 0.5);
  const pairs: Pair[] = [];
  for (let i = 0; i < n; i++) pairs.push({ left: shuffled[i * 2], right: shuffled[i * 2 + 1] });
  return { pairs, distractors: shuffled.slice(n * 2, n * 2 + 8) };
}

export function PairsGame({ level, onDone }: GameComponentProps) {
  const nPairs = 3 + Math.floor((level - 1) / 3); // 3 to 6
  const { pairs, distractors } = useMemo(() => makePairs(nPairs), [nPairs]);
  const tip = useMemo(() => pick(MEMORY_TIPS), []);

  const [phase, setPhase] = useState<'intro' | 'study' | 'test' | 'feedback'>('intro');
  const [testIx, setTestIx] = useState(0);
  const [flash, setFlash] = useState<'correct' | 'wrong' | null>(null);
  const [answered, setAnswered] = useState<string | null>(null);

  const order = useMemo(() => [...pairs].sort(() => Math.random() - 0.5), [pairs]);
  const correct = useRef(0);

  const choicesFor = useCallback(
    (p: Pair): string[] => {
      const wrong = new Set<string>();
      const pool = [...pairs.map((x) => x.right).filter((w) => w !== p.right), ...distractors];
      while (wrong.size < 3 && pool.length) {
        const w = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
        if (w !== p.right) wrong.add(w);
      }
      return [p.right, ...wrong].sort(() => Math.random() - 0.5);
    },
    [pairs, distractors]
  );

  const [choices, setChoices] = useState<string[]>([]);

  const startTest = useCallback(() => {
    setChoices(choicesFor(order[0]));
    setTestIx(0);
    setPhase('test');
  }, [choicesFor, order]);

  const answer = useCallback(
    (w: string) => {
      if (phase !== 'test') return;
      const p = order[testIx];
      const ok = w === p.right;
      setAnswered(w);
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
        setAnswered(null);
        if (testIx + 1 >= order.length) {
          onDone({ score: Math.round((correct.current / order.length) * 100) });
        } else {
          setChoices(choicesFor(order[testIx + 1]));
          setTestIx(testIx + 1);
          setPhase('test');
        }
      }, 900);
    },
    [phase, order, testIx, choicesFor, onDone]
  );

  if (phase === 'intro') {
    return (
      <GameIntro
        title="Τα Ζευγάρια"
        emoji="🤝"
        instructions={
          'Θα δεις μερικά ζευγάρια λέξεων. Μάθε ποια λέξη πάει με ποια.\n\nΜετά θα σου δείχνω την πρώτη και θα βρίσκεις το ταίρι της.'
        }
        onStart={() => setPhase('study')}
      />
    );
  }

  if (phase === 'study') {
    return (
      <View style={{ flex: 1 }}>
        <Heading size="h2" center>
          Μάθε τα ζευγάρια
        </Heading>
        <Spacer h={space.s} />
        <Card tint={colors.amberSoft}>
          <Body size="body" center>
            {tip}
          </Body>
        </Card>
        <Spacer h={space.m} />
        {pairs.map((p) => (
          <Card key={p.left} style={{ marginBottom: space.s, paddingVertical: space.m }}>
            <Body size="h3" center bold>
              {p.left}  +  {p.right}
            </Body>
          </Card>
        ))}
        <Spacer h={space.m} />
        <BigButton label="ΤΑ ΕΜΑΘΑ" onPress={startTest} />
      </View>
    );
  }

  const p = order[testIx];
  return (
    <View style={{ flex: 1 }}>
      <ProgressDots current={testIx + (phase === 'feedback' ? 1 : 0)} total={order.length} />
      <Spacer h={space.l} />
      <Body size="h3" center color={colors.inkSoft}>
        Ποιο είναι το ταίρι της λέξης
      </Body>
      <Spacer h={space.s} />
      <Heading size="h1" center>
        {p.left}
      </Heading>
      <Spacer h={space.l} />
      <View style={{ gap: 12 }}>
        {choices.map((c) => (
          <ChoiceButton
            key={c}
            label={c}
            disabled={phase !== 'test'}
            state={
              phase === 'feedback' && c === p.right
                ? 'correct'
                : phase === 'feedback' && c === answered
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
