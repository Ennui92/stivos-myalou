import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius, shadow, space, TOUCH, type } from '../theme';
import { useStore } from '../store/useStore';
import { buzz, play } from '../sound';

// Scaled type sizes based on the user's text size setting.
export function useT() {
  const scale = useStore((s) => s.settings.textScale);
  return {
    display: Math.round(type.display * scale),
    h1: Math.round(type.h1 * scale),
    h2: Math.round(type.h2 * scale),
    h3: Math.round(type.h3 * scale),
    body: Math.round(type.body * scale),
    small: Math.round(type.small * scale),
    scale,
  };
}

export function Screen({
  children,
  scroll = true,
  style,
}: {
  children: React.ReactNode;
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[styles.scrollInner, style]}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.inner, style]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

export function Heading({
  children,
  size = 'h1',
  color = colors.ink,
  center,
  style,
}: {
  children: React.ReactNode;
  size?: 'display' | 'h1' | 'h2' | 'h3';
  color?: string;
  center?: boolean;
  style?: StyleProp<TextStyle>;
}) {
  const t = useT();
  return (
    <Text
      accessibilityRole="header"
      style={[
        {
          fontFamily: 'GFSDidot_400Regular',
          fontSize: t[size],
          color,
          textAlign: center ? 'center' : 'left',
          lineHeight: Math.round(t[size] * 1.25),
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

export function Body({
  children,
  size = 'body',
  color = colors.ink,
  center,
  bold,
  style,
}: {
  children: React.ReactNode;
  size?: 'body' | 'small' | 'h3' | 'h2';
  color?: string;
  center?: boolean;
  bold?: boolean;
  style?: StyleProp<TextStyle>;
}) {
  const t = useT();
  return (
    <Text
      style={[
        {
          fontSize: t[size],
          color,
          textAlign: center ? 'center' : 'left',
          fontWeight: bold ? '700' : '400',
          lineHeight: Math.round(t[size] * 1.4),
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

export function Card({
  children,
  style,
  tint = colors.card,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  tint?: string;
}) {
  return (
    <View style={[styles.card, { backgroundColor: tint }, style]}>{children}</View>
  );
}

export function BigButton({
  label,
  onPress,
  color = colors.blue,
  textColor = colors.white,
  disabled,
  small,
  icon,
  style,
  silent,
}: {
  label: string;
  onPress: () => void;
  color?: string;
  textColor?: string;
  disabled?: boolean;
  small?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  silent?: boolean;
}) {
  const t = useT();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={() => {
        if (!silent) {
          buzz('tap');
          play('tap');
        }
        onPress();
      }}
      style={({ pressed }) => [
        styles.bigButton,
        {
          backgroundColor: disabled ? colors.border : color,
          minHeight: small ? TOUCH : TOUCH + 14,
          opacity: pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        style,
      ]}
    >
      {icon}
      <Text
        style={{
          color: disabled ? colors.inkSoft : textColor,
          fontSize: small ? t.h3 : t.h2,
          fontWeight: '700',
          textAlign: 'center',
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

// Large tappable answer choice used across games and the quiz.
export function ChoiceButton({
  label,
  onPress,
  state = 'idle',
  disabled,
  height,
}: {
  label: string;
  onPress: () => void;
  state?: 'idle' | 'correct' | 'wrong';
  disabled?: boolean;
  height?: number;
}) {
  const t = useT();
  const bg =
    state === 'correct' ? colors.goodSoft : state === 'wrong' ? colors.badSoft : colors.card;
  const border =
    state === 'correct' ? colors.good : state === 'wrong' ? colors.bad : colors.border;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.choice,
        {
          backgroundColor: bg,
          borderColor: border,
          minHeight: height ?? TOUCH,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <Text
        style={{
          fontSize: t.h3,
          color: colors.ink,
          fontWeight: '600',
          textAlign: 'center',
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function Spacer({ h = space.m }: { h?: number }) {
  return <View style={{ height: h }} />;
}

export function Row({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center' }, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  scrollInner: { padding: space.l, paddingBottom: space.xl },
  inner: { flex: 1, padding: space.l },
  card: {
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.l,
    ...shadow.card,
  },
  bigButton: {
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.l,
    paddingVertical: space.m,
    flexDirection: 'row',
    gap: space.s,
  },
  choice: {
    borderRadius: radius.button,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.m,
    paddingVertical: space.s,
  },
});
