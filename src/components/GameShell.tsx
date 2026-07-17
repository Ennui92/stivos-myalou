import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, space } from '../theme';
import { Body, BigButton, Card, Heading, Spacer, useT } from './ui';

// Shared intro card: what the game is, how to play, one big start button.
export function GameIntro({
  title,
  emoji,
  instructions,
  onStart,
  startLabel = 'ΞΕΚΙΝΑ',
}: {
  title: string;
  emoji: string;
  instructions: string;
  onStart: () => void;
  startLabel?: string;
}) {
  const t = useT();
  return (
    <View style={styles.center}>
      <Text style={{ fontSize: t.display + 14 }} accessibilityLabel={title}>
        {emoji}
      </Text>
      <Spacer h={space.m} />
      <Heading size="h1" center>
        {title}
      </Heading>
      <Spacer h={space.m} />
      <Card style={{ alignSelf: 'stretch' }}>
        <Body size="h3" center>
          {instructions}
        </Body>
      </Card>
      <Spacer h={space.xl} />
      <BigButton label={startLabel} onPress={onStart} style={{ alignSelf: 'stretch' }} />
    </View>
  );
}

// Big unmissable per-trial feedback.
export function FeedbackFlash({ state }: { state: 'correct' | 'wrong' | null }) {
  const t = useT();
  if (!state) return null;
  const good = state === 'correct';
  return (
    <View
      pointerEvents="none"
      style={[styles.flash, { backgroundColor: good ? colors.goodSoft : colors.badSoft }]}
    >
      <Text style={{ fontSize: t.display + 26 }}>{good ? '✓' : '✗'}</Text>
      <Body size="h2" bold color={good ? colors.good : colors.bad}>
        {good ? 'Σωστά!' : 'Δεν πειράζει!'}
      </Body>
    </View>
  );
}

export function ProgressDots({ current, total }: { current: number; total: number }) {
  return (
    <View style={styles.dots} accessibilityLabel={`Γύρος ${current} από ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <View
          key={i}
          style={[
            styles.dot,
            { backgroundColor: i < current ? colors.blue : colors.border },
          ]}
        />
      ))}
    </View>
  );
}

export function computeStars(score: number): 1 | 2 | 3 {
  if (score >= 80) return 3;
  if (score >= 55) return 2;
  return 1;
}

export function Stars({ n, size = 44 }: { n: 1 | 2 | 3; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 6 }} accessibilityLabel={`${n} αστέρια`}>
      {[1, 2, 3].map((i) => (
        <Text key={i} style={{ fontSize: size, opacity: i <= n ? 1 : 0.25 }}>
          ⭐
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  flash: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    zIndex: 10,
  },
  dots: {
    flexDirection: 'row',
    gap: 7,
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  dot: { width: 13, height: 13, borderRadius: 7 },
});
