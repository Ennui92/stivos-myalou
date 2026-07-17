// Progress: the coach's notebook. Form index over time, medals,
// personal bests, per-game levels.
import { router } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';
import { Medal } from '../src/components/Laurel';
import { Body, BigButton, Card, Heading, Row, Screen, Spacer } from '../src/components/ui';
import { GAMES } from '../src/games/registry';
import { currentMedal, MEDALS, useStore } from '../src/store/useStore';
import { colors, space } from '../src/theme';
import type { GameId } from '../src/types';

const CHART_W = 300;
const CHART_H = 150;

function FormChart({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const shown = values.slice(-10);
  const stepX = CHART_W / Math.max(1, shown.length - 1);
  const pts = shown
    .map((v, i) => `${i * stepX},${CHART_H - (v / 100) * (CHART_H - 20) - 10}`)
    .join(' ');
  return (
    <Svg width="100%" height={CHART_H + 20} viewBox={`-10 -5 ${CHART_W + 20} ${CHART_H + 20}`}>
      {[25, 50, 75].map((g) => {
        const y = CHART_H - (g / 100) * (CHART_H - 20) - 10;
        return <Line key={g} x1={0} y1={y} x2={CHART_W} y2={y} stroke={colors.border} strokeWidth={1} />;
      })}
      <Polyline points={pts} fill="none" stroke={colors.blue} strokeWidth={4} strokeLinejoin="round" />
      {shown.map((v, i) => (
        <Circle
          key={i}
          cx={i * stepX}
          cy={CHART_H - (v / 100) * (CHART_H - 20) - 10}
          r={6}
          fill={i === shown.length - 1 ? colors.amber : colors.blue}
        />
      ))}
      {shown.map((v, i) => (
        <SvgText
          key={`t${i}`}
          x={i * stepX}
          y={CHART_H - (v / 100) * (CHART_H - 20) - 20}
          fontSize={13}
          fontWeight="bold"
          fill={colors.ink}
          textAnchor="middle"
        >
          {v}
        </SvgText>
      ))}
    </Svg>
  );
}

export default function Progress() {
  const points = useStore((s) => s.points);
  const streak = useStore((s) => s.streak);
  const totalSessions = useStore((s) => s.totalSessions);
  const levels = useStore((s) => s.levels);
  const raceHistory = useStore((s) => s.raceHistory);
  const quizAnswered = useStore((s) => s.quizAnswered);
  const quizCorrect = useStore((s) => s.quizCorrect);

  const medal = currentMedal(points);

  return (
    <Screen>
      <Heading size="h1">Η Πρόοδός μου 📈</Heading>
      <Spacer h={space.m} />

      <Card>
        <Body size="h3" bold>
          Δείκτης Φόρμας
        </Body>
        {raceHistory.length >= 2 ? (
          <FormChart values={raceHistory.map((r) => r.formIndex)} />
        ) : raceHistory.length === 1 ? (
          <>
            <Spacer h={space.s} />
            <Body size="h2" bold color={colors.blue} center>
              {raceHistory[0].formIndex}
            </Body>
            <Body size="small" center color={colors.inkSoft}>
              Πρώτη μέτρηση! Από τον επόμενο Αγώνα θα βλέπεις την πορεία σου εδώ.
            </Body>
          </>
        ) : (
          <>
            <Spacer h={space.s} />
            <Body size="body" color={colors.inkSoft}>
              Τρέξε τον πρώτο σου Αγώνα για να δεις τη φόρμα σου εδώ!
            </Body>
          </>
        )}
      </Card>

      <Spacer h={space.m} />
      <Row style={{ gap: space.s }}>
        <Card style={{ flex: 1, alignItems: 'center' }}>
          <Body size="h2" bold>{totalSessions}</Body>
          <Body size="small" color={colors.inkSoft} center>προπονήσεις</Body>
        </Card>
        <Card style={{ flex: 1, alignItems: 'center' }}>
          <Body size="h2" bold>{streak} 🔥</Body>
          <Body size="small" color={colors.inkSoft} center>σερί ημερών</Body>
        </Card>
        <Card style={{ flex: 1, alignItems: 'center' }}>
          <Body size="h2" bold>{points}</Body>
          <Body size="small" color={colors.inkSoft} center>πόντοι</Body>
        </Card>
      </Row>

      <Spacer h={space.m} />
      <Card>
        <Body size="h3" bold>
          Τα Μετάλλιά μου
        </Body>
        <Spacer h={space.s} />
        <Row style={{ justifyContent: 'space-around' }}>
          {MEDALS.map((m) => (
            <View key={m.name} style={{ alignItems: 'center', opacity: points >= m.at ? 1 : 0.25, width: 62 }}>
              <Medal size={48} tone={m.icon} />
              <Body size="small" center color={colors.inkSoft}>
                {m.at}π
              </Body>
            </View>
          ))}
        </Row>
        {medal.next && points < medal.next.at && (
          <>
            <Spacer h={space.s} />
            <Body size="small" center color={colors.inkSoft}>
              Ακόμη {medal.next.at - points} πόντοι για το {medal.next.name}!
            </Body>
          </>
        )}
      </Card>

      <Spacer h={space.m} />
      <Card>
        <Body size="h3" bold>
          Επίπεδα Παιχνιδιών
        </Body>
        <Spacer h={space.s} />
        {(Object.keys(GAMES) as GameId[]).map((id) => (
          <Row key={id} style={{ justifyContent: 'space-between', marginBottom: 8 }}>
            <Body size="body">
              {GAMES[id].emoji} {GAMES[id].title}
            </Body>
            <Body size="body" bold color={colors.blue}>
              {levels[id] ?? 1}/10
            </Body>
          </Row>
        ))}
      </Card>

      {quizAnswered > 0 && (
        <>
          <Spacer h={space.m} />
          <Card>
            <Row style={{ justifyContent: 'space-between' }}>
              <Body size="body" bold>🧠 Κουίζ</Body>
              <Body size="body" bold color={colors.blue}>
                {quizCorrect} σωστές από {quizAnswered}
              </Body>
            </Row>
          </Card>
        </>
      )}

      <Spacer h={space.m} />
      <BigButton label="Η Επιστήμη πίσω από την εφαρμογή 🔬" small color={colors.card} textColor={colors.ink} style={{ borderWidth: 1, borderColor: colors.border }} onPress={() => router.push('/science')} />
      <Spacer h={space.s} />
      <BigButton label="ΑΡΧΙΚΗ ΣΕΛΙΔΑ" onPress={() => router.replace('/home')} />
    </Screen>
  );
}
