// «Ο Αγώνας»: the weekly benchmark. Fixed-difficulty tasks so results
// are comparable week to week: reaction, eye speed, word recall, trail.
import { router } from 'expo-router';
import React, { useMemo, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { Celebration } from '../src/components/Celebration';
import { Laurel } from '../src/components/Laurel';
import { Body, BigButton, Card, Heading, Row, Screen, Spacer, useT } from '../src/components/ui';
import { RACE_LISTS } from '../src/content/wordLists';
import { StartGame } from '../src/games/StartGame';
import { TrailGame } from '../src/games/TrailGame';
import { UfovGame } from '../src/games/UfovGame';
import { MemorizeWords, RecallWords } from '../src/games/Words';
import { formIndexFrom } from '../src/logic/formIndex';
import { play } from '../src/sound';
import { useStore } from '../src/store/useStore';
import { colors, space } from '../src/theme';

type Phase = 'intro' | 'words' | 'reaction' | 'ufov' | 'trail' | 'recall' | 'result';

export default function Race() {
  const t = useT();
  const raceWordListIndex = useStore((s) => s.raceWordListIndex);
  const raceHistory = useStore((s) => s.raceHistory);
  const recordRace = useStore((s) => s.recordRace);

  const list = useMemo(() => RACE_LISTS[raceWordListIndex % RACE_LISTS.length], [raceWordListIndex]);

  const [phase, setPhase] = useState<Phase>('intro');
  const [formIndex, setFormIndex] = useState(0);
  const [celebrate, setCelebrate] = useState(0);
  const parts = useRef({ reactionMs: 800, ufovMs: 900, recallCorrect: 0, trailSec: 40, trailErrors: 0 });

  // Captured before recording, so the result screen compares against the
  // genuinely previous race (not the one just saved).
  const prevRef = useRef(raceHistory.length ? raceHistory[raceHistory.length - 1] : null);
  const prev = prevRef.current;

  const finish = (recallCorrect: number) => {
    parts.current.recallCorrect = recallCorrect;
    const fi = formIndexFrom(parts.current);
    setFormIndex(fi);
    recordRace({ ...parts.current, formIndex: fi });
    useStore.setState((s) => ({ raceWordListIndex: s.raceWordListIndex + 1 }));
    setPhase('result');
    setCelebrate(Date.now());
    play('fanfare');
  };

  return (
    <Screen scroll={phase === 'intro' || phase === 'words' || phase === 'result' || phase === 'recall'}>
      {phase === 'intro' && (
        <View>
          <Spacer h={space.l} />
          <Heading size="h1" center>
            Ο Αγώνας της Εβδομάδας 🏆
          </Heading>
          <Spacer h={space.m} />
          <Card>
            <Body size="h3">
              Τέσσερις σύντομες δοκιμασίες, ίδιες κάθε φορά, για να μετρήσουμε τη φόρμα του μυαλού
              σου:
            </Body>
            <Spacer h={space.s} />
            <Body size="body">🏁 Αντανακλαστικά στην εκκίνηση</Body>
            <Body size="body">👁️ Γρήγορο μάτι</Body>
            <Body size="body">🗺️ Το δρομολόγιο</Body>
            <Body size="body">🧠 Μνήμη 5 λέξεων</Body>
          </Card>
          <Spacer h={space.s} />
          <Body size="small" center color={colors.inkSoft}>
            Δεν είναι ιατρική εξέταση. Είναι το χρονόμετρο του προπονητή: δείχνει την πορεία.
          </Body>
          <Spacer h={space.l} />
          <BigButton label="ΣΤΙΣ ΘΕΣΕΙΣ ΣΑΣ!" color={colors.track} onPress={() => setPhase('words')} />
          <Spacer h={space.s} />
          <BigButton label="Πίσω" small color={colors.card} textColor={colors.inkSoft} onPress={() => router.back()} />
        </View>
      )}

      {phase === 'words' && <MemorizeWords list={list} onDone={() => setPhase('reaction')} />}

      {phase === 'reaction' && (
        <StartGame
          level={5}
          race
          onDone={(r) => {
            parts.current.reactionMs = r.detail?.medianMs ?? 800;
            setPhase('ufov');
          }}
        />
      )}

      {phase === 'ufov' && (
        <UfovGame
          level={5}
          race
          onDone={(r) => {
            parts.current.ufovMs = r.detail?.bestExposureMs ?? 900;
            setPhase('trail');
          }}
        />
      )}

      {phase === 'trail' && (
        <TrailGame
          level={5}
          race
          onDone={(r) => {
            parts.current.trailSec = r.detail?.sec ?? 40;
            parts.current.trailErrors = r.detail?.errors ?? 0;
            setPhase('recall');
          }}
        />
      )}

      {phase === 'recall' && <RecallWords list={list} onDone={(c) => finish(c)} />}

      {phase === 'result' && (
        <View>
          <Spacer h={space.l} />
          <View style={{ alignItems: 'center' }}>
            <Laurel size={110} />
          </View>
          <Heading size="h1" center>
            Τερμάτισες!
          </Heading>
          <Spacer h={space.m} />
          <Card style={{ alignItems: 'center' }}>
            <Body size="body" color={colors.inkSoft}>
              Δείκτης Φόρμας
            </Body>
            <Text style={{ fontSize: t.display + 22, fontWeight: '800', color: colors.blue }}>
              {formIndex}
            </Text>
            {prev && (
              <Body size="h3" bold color={formIndex >= prev.formIndex ? colors.good : colors.amber}>
                {formIndex > prev.formIndex
                  ? `+${formIndex - prev.formIndex} από την περασμένη φορά! 📈`
                  : formIndex === prev.formIndex
                    ? 'Ίδια με την περασμένη φορά. Σταθερός!'
                    : 'Κάθε αγώνας είναι διαφορετικός. Συνεχίζουμε!'}
              </Body>
            )}
          </Card>
          <Spacer h={space.m} />
          <Row style={{ gap: space.s }}>
            <Card style={{ flex: 1, alignItems: 'center' }}>
              <Body size="small" color={colors.inkSoft}>Αντανακλαστικά</Body>
              <Body size="h3" bold>{(parts.current.reactionMs / 1000).toFixed(2)}s</Body>
            </Card>
            <Card style={{ flex: 1, alignItems: 'center' }}>
              <Body size="small" color={colors.inkSoft}>Μνήμη</Body>
              <Body size="h3" bold>{parts.current.recallCorrect}/5</Body>
            </Card>
          </Row>
          <Spacer h={space.s} />
          <Body size="small" center color={colors.inkSoft}>
            Ο επόμενος Αγώνας ξεκλειδώνει σε 7 ημέρες. Μέχρι τότε: προπόνηση!
          </Body>
          <Spacer h={space.l} />
          <BigButton label="ΑΡΧΙΚΗ ΣΕΛΙΔΑ" onPress={() => router.replace('/home')} />
          <Celebration trigger={celebrate} />
        </View>
      )}
    </Screen>
  );
}
