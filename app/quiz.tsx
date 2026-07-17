// The knowledge quiz: athletics, modern Greek history, rempetiko,
// general culture. Semantic memory, joy, easy wins on hard days.
import { router } from 'expo-router';
import React, { useMemo, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { Celebration } from '../src/components/Celebration';
import { ProgressDots } from '../src/components/GameShell';
import { Body, BigButton, Card, ChoiceButton, Heading, Screen, Spacer, useT } from '../src/components/ui';
import { QUIZ, QUIZ_CATEGORIES } from '../src/content/quizData';
import { buzz, play } from '../src/sound';
import { useStore } from '../src/store/useStore';
import { colors, space } from '../src/theme';
import type { QuizQuestion } from '../src/types';

const ROUND = 8;

type Cat = 'sports' | 'history' | 'rempetiko' | 'general' | 'mixed';

function pickQuestions(cat: Cat, recentIds: string[]): QuizQuestion[] {
  let pool = cat === 'mixed' ? [...QUIZ] : QUIZ.filter((q) => q.category === cat);
  const fresh = pool.filter((q) => !recentIds.includes(q.id));
  if (fresh.length >= ROUND) pool = fresh;
  return pool.sort(() => Math.random() - 0.5).slice(0, Math.min(ROUND, pool.length));
}

export default function Quiz() {
  const t = useT();
  const recentQuizIds = useStore((s) => s.recentQuizIds);
  const recordQuizRound = useStore((s) => s.recordQuizRound);

  const [cat, setCat] = useState<Cat | null>(null);
  const [ix, setIx] = useState(0);
  const [answered, setAnswered] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const [celebrate, setCelebrate] = useState(0);
  const correct = useRef(0);

  const questions = useMemo(
    () => (cat ? pickQuestions(cat, recentQuizIds) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cat]
  );
  const choices = useMemo(
    () =>
      questions[ix]
        ? [questions[ix].correct, ...questions[ix].wrong].sort(() => Math.random() - 0.5)
        : [],
    [questions, ix]
  );

  if (!cat) {
    return (
      <Screen>
        <Heading size="h1" center>
          Το Κουίζ 🧠
        </Heading>
        <Spacer h={space.s} />
        <Body size="body" center color={colors.inkSoft}>
          Διάλεξε θέμα
        </Body>
        <Spacer h={space.l} />
        <View style={{ gap: space.s }}>
          {QUIZ_CATEGORIES.map((c) => (
            <BigButton
              key={c.key}
              label={`${c.emoji} ${c.label}`}
              color={colors.card}
              textColor={colors.ink}
              style={{ borderWidth: 2, borderColor: colors.border }}
              onPress={() => setCat(c.key)}
            />
          ))}
          <BigButton label="🎲 Λίγο από όλα" onPress={() => setCat('mixed')} />
        </View>
        <Spacer h={space.m} />
        <BigButton
          label="Πίσω"
          small
          color={colors.card}
          textColor={colors.inkSoft}
          onPress={() => router.back()}
        />
      </Screen>
    );
  }

  if (finished) {
    const n = correct.current;
    const total = questions.length;
    return (
      <Screen>
        <Spacer h={space.xl} />
        <Heading size="h1" center>
          {n >= total * 0.8 ? 'Πρωταθλητής! 🏆' : n >= total * 0.5 ? 'Πολύ καλά! 🏅' : 'Καλή προσπάθεια! 💪'}
        </Heading>
        <Spacer h={space.l} />
        <Card style={{ alignItems: 'center' }}>
          <Text style={{ fontSize: t.display + 16 }}>{n >= total * 0.8 ? '🥇' : n >= total * 0.5 ? '🥈' : '🎽'}</Text>
          <Spacer h={space.s} />
          <Body size="h2" bold center>
            {n} στις {total} σωστές!
          </Body>
          <Body size="body" center color={colors.inkSoft}>
            +{n * 2} πόντοι δύναμης
          </Body>
        </Card>
        <Spacer h={space.l} />
        <BigButton
          label="ΚΙ ΑΛΛΟ ΚΟΥΙΖ"
          onPress={() => {
            correct.current = 0;
            setIx(0);
            setAnswered(null);
            setFinished(false);
            setCat(null);
          }}
        />
        <Spacer h={space.s} />
        <BigButton label="ΑΡΧΙΚΗ ΣΕΛΙΔΑ" color={colors.card} textColor={colors.ink} small onPress={() => router.replace('/home')} />
        <Celebration trigger={celebrate} />
      </Screen>
    );
  }

  const q = questions[ix];
  if (!q) {
    return (
      <Screen>
        <Body center>Δεν βρέθηκαν ερωτήσεις.</Body>
        <BigButton label="Πίσω" onPress={() => setCat(null)} />
      </Screen>
    );
  }

  const answer = (c: string) => {
    if (answered) return;
    setAnswered(c);
    if (c === q.correct) {
      correct.current += 1;
      buzz('success');
      play('success');
    } else {
      buzz('error');
    }
  };

  const next = () => {
    setAnswered(null);
    if (ix + 1 >= questions.length) {
      recordQuizRound(correct.current, questions.length, questions.map((x) => x.id));
      setFinished(true);
      if (correct.current >= questions.length * 0.6) {
        setCelebrate(Date.now());
        play('fanfare');
      }
    } else {
      setIx(ix + 1);
    }
  };

  return (
    <Screen>
      <ProgressDots current={ix + (answered ? 1 : 0)} total={questions.length} />
      <Spacer h={space.l} />
      <Heading size="h2">{q.q}</Heading>
      <Spacer h={space.l} />
      <View style={{ gap: 12 }}>
        {choices.map((c) => (
          <ChoiceButton
            key={c}
            label={c}
            disabled={!!answered}
            state={
              answered && c === q.correct
                ? 'correct'
                : answered === c
                  ? 'wrong'
                  : 'idle'
            }
            onPress={() => answer(c)}
          />
        ))}
      </View>
      {answered && (
        <>
          <Spacer h={space.m} />
          <Card tint={colors.blueSoft}>
            <Body size="body" bold color={colors.blue}>
              Το ήξερες;
            </Body>
            <Spacer h={4} />
            <Body size="body">{q.fact}</Body>
          </Card>
          <Spacer h={space.m} />
          <BigButton label={ix + 1 >= questions.length ? 'ΤΕΛΟΣ' : 'ΕΠΟΜΕΝΗ →'} onPress={next} />
        </>
      )}
    </Screen>
  );
}
