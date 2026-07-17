import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { colors } from '../theme';

const PIECES = 14;
const PALETTE = [colors.blue, colors.amber, colors.laurel, colors.track, colors.gold];

// Lightweight confetti burst using core Animated (no native deps).
export function Celebration({ trigger }: { trigger: number }) {
  const anims = useRef(
    Array.from({ length: PIECES }, () => new Animated.Value(0))
  ).current;

  useEffect(() => {
    if (!trigger) return;
    anims.forEach((a) => a.setValue(0));
    Animated.stagger(
      24,
      anims.map((a) =>
        Animated.timing(a, {
          toValue: 1,
          duration: 1250,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        })
      )
    ).start();
  }, [trigger, anims]);

  if (!trigger) return null;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {anims.map((a, i) => {
        const angle = (i / PIECES) * Math.PI * 2;
        const dist = 90 + (i % 4) * 36;
        const tx = a.interpolate({
          inputRange: [0, 1],
          outputRange: [0, Math.cos(angle) * dist],
        });
        const ty = a.interpolate({
          inputRange: [0, 1],
          outputRange: [0, Math.sin(angle) * dist + 60],
        });
        const rot = a.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${240 + i * 40}deg`] });
        const op = a.interpolate({ inputRange: [0, 0.75, 1], outputRange: [1, 1, 0] });
        return (
          <Animated.View
            key={i}
            style={[
              styles.piece,
              {
                backgroundColor: PALETTE[i % PALETTE.length],
                borderRadius: i % 3 === 0 ? 7 : 2,
                opacity: op,
                transform: [{ translateX: tx }, { translateY: ty }, { rotate: rot }],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  piece: {
    position: 'absolute',
    top: '30%',
    left: '48%',
    width: 14,
    height: 14,
  },
});
