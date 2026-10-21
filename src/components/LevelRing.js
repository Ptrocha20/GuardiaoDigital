/* Mostrador do nível: 32 marcas à volta do número; as acesas mostram o progresso para o próximo. */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { colors, fonts } from '../theme';

const TICKS = 32;

export default function LevelRing({ level, progress, size = 92, color = colors.text }) {
  const c = size / 2;
  const lit = Math.max(1, Math.round(progress * TICKS));
  return (
    <View style={{ width: size, height: size }} accessibilityLabel={`Nível ${level}, ${Math.round(progress * 100)} % para o próximo`}>
      <Svg width={size} height={size}>
        {Array.from({ length: TICKS }, (_, k) => {
          const a = (k / TICKS) * 2 * Math.PI;
          const sin = Math.sin(a);
          const cos = Math.cos(a);
          return (
            <Line
              key={k} x1={c + c * 0.8 * sin} y1={c - c * 0.8 * cos} x2={c + c * 0.97 * sin} y2={c - c * 0.97 * cos}
              stroke={k < lit ? color : colors.borderStrong} strokeWidth={3}
            />
          );
        })}
      </Svg>
      <View style={{ ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontFamily: fonts.mono[500], fontSize: 9, color: colors.textMuted, letterSpacing: 1.4 }}>NÍVEL</Text>
        <Text style={{ fontFamily: fonts.display[900], fontSize: size * 0.4, lineHeight: size * 0.44, color: colors.text }}>{level}</Text>
      </View>
    </View>
  );
}
