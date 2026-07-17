import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Medal } from '../src/components/Laurel';
import { Body, BigButton, Card, Heading, Row, Screen, Spacer, useT } from '../src/components/ui';
import { greeting } from '../src/content/coach';
import { currentMedal, raceAvailable, todayKey, useStore } from '../src/store/useStore';
import { colors, space } from '../src/theme';

export default function Home() {
  const t = useT();
  const name = useStore((s) => s.name);
  const streak = useStore((s) => s.streak);
  const points = useStore((s) => s.points);
  const lastSessionDate = useStore((s) => s.lastSessionDate);
  const lastRaceDate = useStore((s) => s.lastRaceDate);
  const totalSessions = useStore((s) => s.totalSessions);

  const hello = useMemo(() => greeting(), []);
  const doneToday = lastSessionDate === todayKey();
  const race = raceAvailable(lastRaceDate);
  const medal = currentMedal(points);

  return (
    <Screen>
      <Heading size="h1">{hello}</Heading>
      <Body size="h2" color={colors.blue} bold>
        {name}
      </Body>
      <Spacer h={space.l} />

      <Row style={{ gap: space.s }}>
        <Card style={{ flex: 1, alignItems: 'center', paddingVertical: space.m }}>
          <Text style={{ fontSize: t.h1 }}>🔥</Text>
          <Body size="h2" bold>
            {streak}
          </Body>
          <Body size="small" color={colors.inkSoft} center>
            σερί ημερών
          </Body>
        </Card>
        <Card style={{ flex: 1, alignItems: 'center', paddingVertical: space.m }}>
          <Text style={{ fontSize: t.h1 }}>💪</Text>
          <Body size="h2" bold>
            {points}
          </Body>
          <Body size="small" color={colors.inkSoft} center>
            πόντοι δύναμης
          </Body>
        </Card>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Η πρόοδός μου"
          onPress={() => router.push('/progress')}
          style={{ flex: 1 }}
        >
          <Card style={{ alignItems: 'center', paddingVertical: space.m }}>
            {medal.current ? (
              <Medal size={t.h1 + 12} tone={medal.current.icon} />
            ) : (
              <Text style={{ fontSize: t.h1 }}>🎽</Text>
            )}
            <Body size="small" color={colors.inkSoft} center>
              {medal.current ? medal.current.name : 'πρώτο μετάλλιο στους 100π'}
            </Body>
          </Card>
        </Pressable>
      </Row>

      <Spacer h={space.l} />

      <BigButton
        label={doneToday ? 'ΚΙ ΑΛΛΗ ΠΡΟΠΟΝΗΣΗ 💪' : 'ΞΕΚΙΝΑ ΤΗΝ ΠΡΟΠΟΝΗΣΗ'}
        color={doneToday ? colors.laurel : colors.blue}
        onPress={() => router.push('/session')}
        style={{ minHeight: 96 }}
      />
      {doneToday && (
        <>
          <Spacer h={space.s} />
          <Body size="body" center color={colors.good} bold>
            ✓ Η σημερινή προπόνηση έγινε! Μπράβο!
          </Body>
        </>
      )}

      <Spacer h={space.m} />
      <Row style={{ gap: space.s }}>
        <BigButton
          label="ΚΟΥΙΖ 🧠"
          small
          color={colors.amber}
          onPress={() => router.push('/quiz')}
          style={{ flex: 1 }}
        />
        <BigButton
          label={race.ok ? 'Ο ΑΓΩΝΑΣ 🏆' : `ΑΓΩΝΑΣ σε ${race.daysLeft}μ`}
          small
          color={race.ok ? colors.track : colors.border}
          textColor={race.ok ? colors.white : colors.inkSoft}
          onPress={() => race.ok && router.push('/race')}
          style={{ flex: 1 }}
        />
      </Row>

      <Spacer h={space.m} />
      <Row style={{ gap: space.s }}>
        <BigButton
          label="Η Πρόοδός μου 📈"
          small
          color={colors.card}
          textColor={colors.ink}
          onPress={() => router.push('/progress')}
          style={{ flex: 1, borderWidth: 1, borderColor: colors.border }}
        />
        <BigButton
          label="Ρυθμίσεις ⚙️"
          small
          color={colors.card}
          textColor={colors.ink}
          onPress={() => router.push('/settings')}
          style={{ flex: 1, borderWidth: 1, borderColor: colors.border }}
        />
      </Row>

      <Spacer h={space.l} />
      {totalSessions > 0 && (
        <Body size="small" center color={colors.inkSoft}>
          {totalSessions} προπονήσεις συνολικά. Η συνέπεια κερδίζει τους αγώνες.
        </Body>
      )}
      <Spacer h={space.s} />
      <Body size="small" center color={colors.inkSoft}>
        Με αγάπη από τον Ερμή ❤️
      </Body>
    </Screen>
  );
}
