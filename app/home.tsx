import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Medal } from '../src/components/Laurel';
import { Body, BigButton, Card, Heading, Row, Screen, Spacer, useT } from '../src/components/ui';
import { greeting, vocative } from '../src/content/coach';
import { currentMedal, raceAvailable, todayKey, useStore } from '../src/store/useStore';
import { colors, space } from '../src/theme';

const MEDAL_SHORT: Record<string, string> = {
  bronze: 'Χάλκινο',
  silver: 'Ασημένιο',
  gold: 'Χρυσό',
  laurel: 'Στεφάνι',
  legend: 'Θρύλος',
};

export default function Home() {
  const t = useT();
  const name = useStore((s) => s.name);
  const streak = useStore((s) => s.streak);
  const points = useStore((s) => s.points);
  const lastSessionDate = useStore((s) => s.lastSessionDate);
  const lastRaceDate = useStore((s) => s.lastRaceDate);
  const totalSessions = useStore((s) => s.totalSessions);

  const hello = useMemo(() => greeting(), []);
  // The date line doubles as gentle daily orientation.
  const dateLine = useMemo(() => {
    const d = new Date().toLocaleDateString('el-GR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
    return d.charAt(0).toUpperCase() + d.slice(1);
  }, []);
  const doneToday = lastSessionDate === todayKey();
  const race = raceAvailable(lastRaceDate);
  const medal = currentMedal(points);

  return (
    <Screen>
      <Heading size="h1">
        {hello}, {vocative(name)}!
      </Heading>
      <Body size="body" color={colors.inkSoft}>
        {dateLine}
      </Body>
      <Spacer h={space.l} />

      <Row style={{ gap: space.s }}>
        <Card style={{ flex: 1, alignItems: 'center', paddingVertical: space.m, paddingHorizontal: space.xs }}>
          <Text style={{ fontSize: t.h1 }}>🔥</Text>
          <Body size="h2" bold>
            {streak}
          </Body>
          <Body size="small" color={colors.inkSoft} center>
            σερί ημερών
          </Body>
        </Card>
        <Card style={{ flex: 1, alignItems: 'center', paddingVertical: space.m, paddingHorizontal: space.xs }}>
          <Text style={{ fontSize: t.h1 }}>💪</Text>
          <Body size="h2" bold>
            {points}
          </Body>
          <Body size="small" color={colors.inkSoft} center>
            πόντοι
          </Body>
        </Card>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Τα μετάλλιά μου"
          onPress={() => router.push('/progress')}
          style={{ flex: 1 }}
        >
          <Card style={{ alignItems: 'center', paddingVertical: space.m, paddingHorizontal: space.xs }}>
            <View style={{ opacity: medal.current ? 1 : 0.35, height: t.h1 + 12, justifyContent: 'center' }}>
              <Medal size={t.h1 + 12} tone={medal.current ? medal.current.icon : 'bronze'} />
            </View>
            <Body size={medal.current ? 'h3' : 'h2'} bold center>
              {medal.current ? MEDAL_SHORT[medal.current.icon] : `${medal.next.at}π`}
            </Body>
            <Body size="small" color={colors.inkSoft} center>
              {medal.current ? 'μετάλλιο' : 'για μετάλλιο'}
            </Body>
          </Card>
        </Pressable>
      </Row>

      <Spacer h={space.l} />

      <BigButton
        label={doneToday ? 'ΠΡΟΠΟΝΗΣΗ ΞΑΝΑ' : 'ΞΕΚΙΝΑ ΤΗΝ ΠΡΟΠΟΝΗΣΗ'}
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
          label={race.ok ? 'ΤΕΣΤ ΦΟΡΜΑΣ 🏆' : `ΤΕΣΤ σε ${race.daysLeft} μέρες`}
          small
          color={race.ok ? colors.track : colors.border}
          textColor={race.ok ? colors.white : colors.inkSoft}
          onPress={() => race.ok && router.push('/race')}
          style={{ flex: 1 }}
        />
      </Row>
      <Spacer h={space.xs} />
      <Body size="small" center color={colors.inkSoft}>
        Το εβδομαδιαίο τεστ μετρά τη φόρμα του μυαλού σου.
      </Body>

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
      <BigButton
        label="Γιατί βοηθάει; Η Επιστήμη 🔬"
        small
        color={colors.card}
        textColor={colors.inkSoft}
        onPress={() => router.push('/science')}
        style={{ borderWidth: 1, borderColor: colors.border }}
      />

      <Spacer h={space.m} />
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
