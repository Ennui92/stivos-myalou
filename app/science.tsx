import { router } from 'expo-router';
import React from 'react';
import { Body, BigButton, Card, Heading, Screen, Spacer } from '../src/components/ui';
import { CITATIONS, SCIENCE_SECTIONS } from '../src/content/science';
import { colors, space } from '../src/theme';

export default function Science() {
  return (
    <Screen>
      <Heading size="h1">Η Επιστήμη 🔬</Heading>
      <Spacer h={space.m} />
      {SCIENCE_SECTIONS.map((s) => (
        <Card key={s.title} style={{ marginBottom: space.m }}>
          <Body size="h3" bold>
            {s.title}
          </Body>
          <Spacer h={space.s} />
          <Body size="body">{s.body}</Body>
        </Card>
      ))}
      <Body size="small" color={colors.inkSoft}>
        {CITATIONS}
      </Body>
      <Spacer h={space.l} />
      <BigButton label="Πίσω" onPress={() => router.back()} />
    </Screen>
  );
}
