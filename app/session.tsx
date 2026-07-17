// The daily training session: learn 5 words, play 3 games, recall the
// words, one reminiscence moment, then the summary with points.
import { router } from 'expo-router';
import React, { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { Celebration } from '../src/components/Celebration';
import { computeStars, Stars } from '../src/components/GameShell';
import { Body, BigButton, Card, Heading, Row, Screen, Spacer } from '../src/components/ui';
import { pick, praiseFor, SCIENCE_SNIPPETS, SESSION_END } from '../src/content/coach';
import { REMINISCENCE_PROMPTS } from '../src/content/reminiscence';
import { SESSION_LISTS } from '../src/content/wordLists';
import { GAMES, planSession } from '../src/games/registry';
import { MemorizeWords, RecallWords } from '../src/games/Words';
import { play } from '../src/sound';
import { useStore } from '../src/store/useStore';
import { colors, space } from '../src/theme';
import type { GameResult } from '../src/types';

type Phase =
  | 'memorize'
  | 'game0'
  | 'game1'
  | 'game2'
  | 'recall'
  | 'reminisce'
  | 'summary';

export default function Session() {
  const levels = useStore((s) => s.levels);
  const totalSessions = useStore((s) => s.totalSessions);
  const wordListIndex = useStore((s) => s.wordListIndex);
  const reminiscenceIndex = useStore((s) => s.reminiscenceIndex);
  const recordSession = useStore((s) => s.recordSession);
  const advanceReminiscence = useStore((s) => s.advanceReminiscence);

  const list = useMemo(() => SESSION_LISTS[wordListIndex % SESSION_LISTS.length], [wordListIndex]);
  const gamePlan = useMemo(() => planSession(totalSessions), [totalSessions]);
  const prompt = useMemo(
    () => REMINISCENCE_PROMPTS[reminiscenceIndex % REMINISCENCE_PROMPTS.length],
    [reminiscenceIndex]
  );

  const [phase, setPhase] = useState<Phase>('memorize');
  const results = useRef<GameResult[]>([]);
  const recall = useRef({ correct: 0, total: 5 });
  const [earned, setEarned] = useState(0);
  const [celebrate, setCelebrate] = useState(0);

  const gameIx = phase === 'game0' ? 0 : phase === 'game1' ? 1 : phase === 'game2' ? 2 : -1;

  const onGameDone = (result: { score: number; detail?: Record<string, number> }) => {
    const id = gamePlan[gameIx];
    results.current.push({
      id,
      level: levels[id] ?? 1,
      score: result.score,
      stars: computeStars(result.score),
      detail: result.detail,
    });
    setPhase(gameIx === 0 ? 'game1' : gameIx === 1 ? 'game2' : 'recall');
  };

  const onRecallDone = (correct: number, total: number) => {
    recall.current = { correct, total };
    setPhase('reminisce');
  };

  const finishSession = () => {
    advanceReminiscence();
    const pts = recordSession(results.current, recall.current.correct, recall.current.total);
    setEarned(pts);
    setPhase('summary');
    setCelebrate(Date.now());
    play('fanfare');
  };

  return (
    <Screen scroll={phase === 'summary' || phase === 'memorize' || phase === 'reminisce'}>
      {phase === 'memorize' && <MemorizeWords list={list} onDone={() => setPhase('game0')} />}

      {gameIx >= 0 &&
        (() => {
          const meta = GAMES[gamePlan[gameIx]];
          const C = meta.Component;
          return (
            <View style={{ flex: 1 }}>
              <Body size="small" center color={colors.inkSoft}>
                Παιχνίδι {gameIx + 1} από 3 · Επίπεδο {levels[meta.id] ?? 1}
              </Body>
              <Spacer h={space.s} />
              <C key={meta.id} level={levels[meta.id] ?? 1} onDone={onGameDone} />
            </View>
          );
        })()}

      {phase === 'recall' && <RecallWords list={list} onDone={onRecallDone} />}

      {phase === 'reminisce' && (
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <Heading size="h2" center>
            Στιγμή Αναμνήσεων 🎞️
          </Heading>
          <Spacer h={space.m} />
          <Card tint={colors.amberSoft}>
            <Body size="h3" center>
              {prompt}
            </Body>
          </Card>
          <Spacer h={space.m} />
          <Body size="body" center color={colors.inkSoft}>
            Πάρε τον χρόνο σου. Οι παλιές ιστορίες είναι προπόνηση για τη μνήμη και το κέφι.
          </Body>
          <Spacer h={space.l} />
          <BigButton label="ΤΟ ΘΥΜΗΘΗΚΑ ✓" onPress={finishSession} />
        </View>
      )}

      {phase === 'summary' && (
        <View>
          <Heading size="h1" center>
            Τέλος Προπόνησης! 🏁
          </Heading>
          <Spacer h={space.m} />
          <Card style={{ alignItems: 'center' }}>
            <Body size="h3" center bold color={colors.blue}>
              +{earned} πόντοι δύναμης
            </Body>
            <Spacer h={space.s} />
            <Body size="body" center>
              {pick(SESSION_END)}
            </Body>
          </Card>
          <Spacer h={space.m} />
          {results.current.map((r) => (
            <Card key={r.id} style={{ marginBottom: space.s }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <View style={{ flex: 1, paddingRight: space.s }}>
                  <Body size="body" bold>
                    {GAMES[r.id].emoji} {GAMES[r.id].title}
                  </Body>
                  <Body size="small" color={colors.inkSoft}>
                    {praiseFor(r.score)}
                  </Body>
                </View>
                <Stars n={r.stars} size={26} />
              </Row>
            </Card>
          ))}
          <Card style={{ marginBottom: space.s }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Body size="body" bold>
                🧠 Οι 5 Λέξεις
              </Body>
              <Body size="h3" bold color={colors.blue}>
                {recall.current.correct}/5
              </Body>
            </Row>
          </Card>
          <Spacer h={space.s} />
          <Card tint={colors.laurelSoft}>
            <Body size="small" center>
              {pick(SCIENCE_SNIPPETS)}
            </Body>
          </Card>
          <Spacer h={space.l} />
          <BigButton label="ΑΡΧΙΚΗ ΣΕΛΙΔΑ" onPress={() => router.replace('/home')} />
          <Celebration trigger={celebrate} />
        </View>
      )}
    </Screen>
  );
}
