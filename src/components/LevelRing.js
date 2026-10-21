/* Anel de progresso do nível, com o número ao centro. */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors, fonts } from '../theme';

export default function LevelRing({ level, progress, size = 92, stroke = 8, color = colors.neon }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size }} accessibilityLabel={`Nível ${level}, ${Math.round(progress * 100)} % para o próximo`}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.surface2} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none"
          strokeDasharray={`${c} ${c}`} strokeDashoffset={c * (1 - Math.max(0.02, progress))} strokeLinecap="round"
        />
      </Svg>
      <View style={{ ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontFamily: fonts.mono[500], fontSize: 10, color: colors.textMuted, letterSpacing: 1 }}>NÍVEL</Text>
        <Text style={{ fontFamily: fonts.mono[700], fontSize: size * 0.32, color: colors.text, marginTop: -2 }}>{level}</Text>
      </View>
    </View>
  );
}
