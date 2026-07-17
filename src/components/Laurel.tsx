import React from 'react';
import Svg, { Circle, Ellipse, G, Path, Text as SvgText } from 'react-native-svg';
import { colors } from '../theme';

// Laurel wreath: two mirrored branches of simple leaf ellipses.
export function Laurel({ size = 120, color = colors.laurel }: { size?: number; color?: string }) {
  const leaves = [];
  const cx = 50;
  const cy = 55;
  const r = 34;
  for (let i = 0; i < 7; i++) {
    // Angles sweep from bottom (270deg) up each side.
    const a = (Math.PI / 180) * (115 + i * 22);
    const x = cx - r * Math.sin(a - Math.PI / 2) * -1;
    const y = cy - r * Math.cos(a - Math.PI / 2) * -1;
    const rot = 115 + i * 22 - 90;
    leaves.push(
      <G key={`l${i}`} transform={`translate(${cx - r * Math.cos(a)}, ${cy - r * Math.sin(a)}) rotate(${rot})`}>
        <Ellipse rx={4.5} ry={11} fill={color} />
      </G>,
      <G key={`r${i}`} transform={`translate(${cx + r * Math.cos(a)}, ${cy - r * Math.sin(a)}) rotate(${-rot})`}>
        <Ellipse rx={4.5} ry={11} fill={color} />
      </G>
    );
    void x;
    void y;
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {leaves}
    </Svg>
  );
}

// Medal disc with ribbon; tone picks the metal.
export function Medal({
  size = 64,
  tone,
}: {
  size?: number;
  tone: 'bronze' | 'silver' | 'gold' | 'laurel' | 'legend';
}) {
  if (tone === 'laurel' || tone === 'legend') {
    return <Laurel size={size} color={tone === 'legend' ? colors.gold : colors.laurel} />;
  }
  const fill = tone === 'gold' ? colors.gold : tone === 'silver' ? colors.silver : colors.bronze;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Path d="M35 5 L50 38 L65 5 L80 5 L58 45 L42 45 L20 5 Z" fill={colors.track} />
      <Circle cx={50} cy={66} r={28} fill={fill} />
      <Circle cx={50} cy={66} r={21} fill="none" stroke="#ffffff" strokeWidth={2.5} opacity={0.6} />
      <SvgText x={50} y={75} fontSize={26} fontWeight="bold" fill="#fff" textAnchor="middle">
        1
      </SvgText>
    </Svg>
  );
}

// Stylized running track oval used as decoration and as the UFOV field.
export function TrackOval({
  width = 300,
  height = 190,
  children,
}: {
  width?: number;
  height?: number;
  children?: React.ReactNode;
}) {
  return (
    <Svg width={width} height={height} viewBox="0 0 300 190">
      <Ellipse cx={150} cy={95} rx={140} ry={82} fill={colors.track} />
      <Ellipse cx={150} cy={95} rx={128} ry={70} fill="none" stroke="#ffffff" strokeWidth={2} opacity={0.85} />
      <Ellipse cx={150} cy={95} rx={110} ry={54} fill="none" stroke="#ffffff" strokeWidth={2} opacity={0.85} />
      <Ellipse cx={150} cy={95} rx={92} ry={38} fill="none" stroke="#ffffff" strokeWidth={2} opacity={0.85} />
      <Ellipse cx={150} cy={95} rx={74} ry={24} fill={colors.laurelSoft} />
      {children}
    </Svg>
  );
}

// Simple runner glyph built from circles and strokes.
export function Runner({ size = 40, color = colors.ink }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Circle cx={62} cy={18} r={11} fill={color} />
      <Path
        d="M40 45 Q52 30 64 38 L58 58 Q56 66 48 70 L30 88"
        stroke={color}
        strokeWidth={11}
        strokeLinecap="round"
        fill="none"
      />
      <Path d="M60 56 L78 74" stroke={color} strokeWidth={10} strokeLinecap="round" />
      <Path d="M44 42 L22 52" stroke={color} strokeWidth={9} strokeLinecap="round" />
      <Path d="M62 40 L84 44" stroke={color} strokeWidth={9} strokeLinecap="round" />
    </Svg>
  );
}
