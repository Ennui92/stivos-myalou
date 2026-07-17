// Session memory bookends: learn 5 words at the start (with a strategy
// tip), recall them at the end from a 10-word grid. Delayed recall is
// the subtask most sensitive to early memory change, and strategy
// coaching is what the clinical literature actually supports.
import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { colors, space } from '../theme';
import { Body, BigButton, Card, ChoiceButton, Heading, Spacer } from '../components/ui';
import { MEMORY_TIPS, pick } from '../content/coach';
import type { WordList } from '../content/wordLists';
import { buzz, play } from '../sound';

export function MemorizeWords({
  list,
  onDone,
}: {
  list: WordList;
  onDone: () => void;
}) {
  const tip = useMemo(() => pick(MEMORY_TIPS), []);
  return (
    <View style={{ flex: 1 }}>
      <Heading size="h2" center>
        Οι 5 Λέξεις της Προπόνησης
      </Heading>
      <Spacer h={space.s} />
      <Body size="body" center color={colors.inkSoft}>
        Μάθε τις καλά. Θα σε ρωτήσω ΜΕΤΑ τα παιχνίδια!
      </Body>
      <Spacer h={space.m} />
      {list.words.map((w) => (
        <Card key={w} style={{ marginBottom: space.s, paddingVertical: space.m }}>
          <Body size="h2" center bold>
            {w}
          </Body>
        </Card>
      ))}
      <Spacer h={space.s} />
      <Card tint={colors.amberSoft}>
        <Body size="small" center>
          {tip}
        </Body>
      </Card>
      <Spacer h={space.m} />
      <BigButton label="ΤΙΣ ΕΜΑΘΑ, ΠΑΜΕ!" onPress={onDone} />
    </View>
  );
}

export function RecallWords({
  list,
  onDone,
}: {
  list: WordList;
  onDone: (correct: number, total: number) => void;
}) {
  const grid = useMemo(
    () => [...list.words, ...list.foils].sort(() => Math.random() - 0.5),
    [list]
  );
  const [selected, setSelected] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);

  const toggle = (w: string) => {
    if (checked) return;
    buzz('tap');
    setSelected((cur) =>
      cur.includes(w) ? cur.filter((x) => x !== w) : cur.length < 5 ? [...cur, w] : cur
    );
  };

  const check = () => {
    setChecked(true);
    const correct = selected.filter((w) => list.words.includes(w)).length;
    if (correct >= 4) play('success');
    setTimeout(() => onDone(correct, 5), 2500);
  };

  return (
    <View style={{ flex: 1 }}>
      <Heading size="h2" center>
        Θυμάσαι τις 5 λέξεις;
      </Heading>
      <Spacer h={space.s} />
      <Body size="body" center color={colors.inkSoft}>
        Διάλεξε τις 5 λέξεις που έμαθες στην αρχή.
      </Body>
      <Spacer h={space.m} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
        {grid.map((w) => {
          const isSel = selected.includes(w);
          const isTarget = list.words.includes(w);
          let state: 'idle' | 'correct' | 'wrong' = 'idle';
          if (checked && isSel) state = isTarget ? 'correct' : 'wrong';
          if (checked && !isSel && isTarget) state = 'correct';
          return (
            <View key={w} style={{ width: '47%' }}>
              <ChoiceButton
                label={isSel && !checked ? `✓ ${w}` : w}
                state={state}
                onPress={() => toggle(w)}
              />
            </View>
          );
        })}
      </View>
      <Spacer h={space.m} />
      {!checked && (
        <BigButton
          label={`ΕΛΕΓΧΟΣ (${selected.length}/5)`}
          disabled={selected.length !== 5}
          onPress={check}
        />
      )}
      {checked && (
        <Body size="h3" center bold color={colors.blue}>
          Βρήκες {selected.filter((w) => list.words.includes(w)).length} από 5!
        </Body>
      )}
    </View>
  );
}
