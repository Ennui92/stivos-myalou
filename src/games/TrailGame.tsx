// «Το Δρομολόγιο»: trail making. Tap the checkpoints in order,
// numbers only at first, alternating numbers and Greek letters at
// higher levels (like Trail Making Test B).
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { colors, space } from '../theme';
import { Body, Spacer, useT } from '../components/ui';
import { GameIntro, ProgressDots } from '../components/GameShell';
import { buzz, play } from '../sound';
import type { GameComponentProps } from './types';

const GREEK = ['Α', 'Β', 'Γ', 'Δ', 'Ε'];
const FIELD_H = 430;
const NODE = 66;

interface Node {
  label: string;
  x: number; // 0-1
  y: number;
}

function makeNodes(level: number, race?: boolean): Node[] {
  let labels: string[];
  if (race) {
    labels = ['1', '2', '3', '4', '5', '6', '7', '8'];
  } else if (level <= 3) {
    labels = Array.from({ length: 6 + (level > 1 ? 1 : 0) }, (_, i) => String(i + 1));
  } else if (level <= 6) {
    labels = Array.from({ length: 9 }, (_, i) => String(i + 1));
  } else {
    labels = [];
    const n = level >= 9 ? 5 : 4;
    for (let i = 0; i < n; i++) {
      labels.push(String(i + 1));
      labels.push(GREEK[i]);
    }
  }
  // Grid placement with jitter keeps nodes from overlapping.
  const cols = 3;
  const rows = Math.ceil(labels.length / cols);
  const cells: { cx: number; cy: number }[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) cells.push({ cx: c, cy: r });
  cells.sort(() => Math.random() - 0.5);
  return labels.map((label, i) => {
    const cell = cells[i];
    return {
      label,
      x: (cell.cx + 0.5) / cols + (Math.random() - 0.5) * 0.14,
      y: (cell.cy + 0.5) / rows + (Math.random() - 0.5) * (0.4 / rows),
    };
  });
}

export function TrailGame({ level, race, onDone }: GameComponentProps) {
  const t = useT();
  const [phase, setPhase] = useState<'intro' | 'play'>('intro');
  const [nodes, setNodes] = useState<Node[]>([]);
  const [reached, setReached] = useState(0);
  const [wrongIx, setWrongIx] = useState<number | null>(null);

  const startedAt = useRef(0);
  const errors = useRef(0);
  const wrongTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (wrongTimer.current) clearTimeout(wrongTimer.current);
  }, []);

  const isTypeB = useMemo(() => !race && level >= 7, [level, race]);

  const start = useCallback(() => {
    setNodes(makeNodes(level, race));
    setReached(0);
    errors.current = 0;
    startedAt.current = Date.now();
    setPhase('play');
  }, [level, race]);

  const tapNode = useCallback(
    (ix: number) => {
      if (ix === reached) {
        buzz('tap');
        play('tap');
        const next = reached + 1;
        setReached(next);
        if (next >= nodes.length) {
          const sec = (Date.now() - startedAt.current) / 1000;
          const par = nodes.length * (race ? 1.9 : 2.3 - level * 0.08);
          const raw = 100 - Math.max(0, sec - par) * 4 - errors.current * 8;
          const score = Math.round(Math.max(0, Math.min(100, raw)));
          play('success');
          onDone({ score, detail: { sec: Math.round(sec * 10) / 10, errors: errors.current } });
        }
      } else if (ix > reached) {
        errors.current += 1;
        setWrongIx(ix);
        buzz('error');
        if (wrongTimer.current) clearTimeout(wrongTimer.current);
        wrongTimer.current = setTimeout(() => setWrongIx(null), 600);
      }
    },
    [reached, nodes.length, level, race, onDone]
  );

  if (phase === 'intro') {
    return (
      <GameIntro
        title="Το Δρομολόγιο"
        emoji="🗺️"
        instructions={
          isTypeB
            ? 'Πάτα τα σημεία εναλλάξ: νούμερο και μετά γράμμα.\n\n1 → Α → 2 → Β → 3 → Γ...\n\nΌσο πιο γρήγορα, τόσο καλύτερα!'
            : 'Πάτα τα σημεία με τη σειρά: 1, 2, 3...\n\nΣαν διαδρομή στην πίστα, από την εκκίνηση ως τον τερματισμό. Όσο πιο γρήγορα, τόσο καλύτερα!'
        }
        onStart={start}
      />
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <ProgressDots current={reached} total={nodes.length} />
      <Spacer h={space.s} />
      <View style={[styles.field, { height: FIELD_H }]}>
        <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
          {nodes.slice(0, Math.max(0, reached - 1)).map((n, i) => {
            const a = nodes[i];
            const b = nodes[i + 1];
            if (!b || i + 1 >= reached) return null;
            return (
              <Line
                key={i}
                x1={`${a.x * 100}%`}
                y1={`${a.y * 100}%`}
                x2={`${b.x * 100}%`}
                y2={`${b.y * 100}%`}
                stroke={colors.track}
                strokeWidth={5}
                strokeLinecap="round"
              />
            );
          })}
        </Svg>
        {nodes.map((n, ix) => {
          const done = ix < reached;
          const isNext0 = ix === 0 && reached === 0;
          const wrong = wrongIx === ix;
          return (
            <Pressable
              key={`${n.label}-${ix}`}
              accessibilityRole="button"
              accessibilityLabel={`Σημείο ${n.label}`}
              onPress={() => tapNode(ix)}
              style={[
                styles.node,
                {
                  left: `${n.x * 100}%`,
                  top: `${n.y * 100}%`,
                  backgroundColor: wrong
                    ? colors.badSoft
                    : done
                      ? colors.blue
                      : colors.white,
                  borderColor: wrong
                    ? colors.bad
                    : done
                      ? colors.blue
                      : isNext0
                        ? colors.amber
                        : colors.border,
                },
              ]}
            >
              <Text
                style={{
                  fontSize: t.h2,
                  fontWeight: '800',
                  color: done ? colors.white : colors.ink,
                }}
              >
                {n.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Spacer h={space.s} />
      <Body size="body" center color={colors.inkSoft}>
        {isTypeB ? 'Εναλλάξ: 1 → Α → 2 → Β...' : 'Με τη σειρά: 1 → 2 → 3...'}
      </Body>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    backgroundColor: colors.laurelSoft,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  node: {
    position: 'absolute',
    width: NODE,
    height: NODE,
    marginLeft: -NODE / 2,
    marginTop: -NODE / 2,
    borderRadius: NODE / 2,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
