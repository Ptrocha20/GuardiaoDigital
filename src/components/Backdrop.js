/* Fundo de todos os ecrãs: grelha de circuito ténue e dois halos de cor. */

import React from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { Defs, Line, RadialGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '../theme';

const STEP = 32;

export default function Backdrop() {
  const { width, height } = useWindowDimensions();
  const cols = Math.ceil(width / STEP);
  const rows = Math.ceil(height / STEP);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width={width} height={height}>
        <Defs>
          <RadialGradient id="haloTop" cx="85%" cy="0%" r="70%">
            <Stop offset="0" stopColor={colors.neon} stopOpacity="0.16" />
            <Stop offset="1" stopColor={colors.neon} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="haloBottom" cx="0%" cy="100%" r="70%">
            <Stop offset="0" stopColor={colors.violet} stopOpacity="0.14" />
            <Stop offset="1" stopColor={colors.violet} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect width={width} height={height} fill={colors.bg} />
        {Array.from({ length: cols + 1 }, (_, i) => (
          <Line key={`c${i}`} x1={i * STEP} y1={0} x2={i * STEP} y2={height} stroke={colors.border} strokeOpacity={0.35} strokeWidth={0.5} />
        ))}
        {Array.from({ length: rows + 1 }, (_, i) => (
          <Line key={`r${i}`} x1={0} y1={i * STEP} x2={width} y2={i * STEP} stroke={colors.border} strokeOpacity={0.35} strokeWidth={0.5} />
        ))}
        <Rect width={width} height={height} fill="url(#haloTop)" />
        <Rect width={width} height={height} fill="url(#haloBottom)" />
      </Svg>
    </View>
  );
}
