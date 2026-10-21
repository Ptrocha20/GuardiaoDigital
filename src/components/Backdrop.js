/* Fundo de todos os ecrãs: tinta lisa com uma matriz de pontos ténue. */

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Pattern, Rect } from 'react-native-svg';
import { colors } from '../theme';

const STEP = 20;

export default function Backdrop() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern id="dots" width={STEP} height={STEP} patternUnits="userSpaceOnUse">
            <Circle cx={STEP / 2} cy={STEP / 2} r={0.9} fill={colors.border} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill={colors.bg} />
        <Rect width="100%" height="100%" fill="url(#dots)" />
      </Svg>
    </View>
  );
}
