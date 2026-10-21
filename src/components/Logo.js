/* Marca do Guardião Digital: escudo de papel com um circuito e um visto,
   com o contorno desviado em magenta e ciano (o desvio cromático da marca). */

import React, { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '../theme';

const SHIELD = 'M50 6 L86 20 V48 C86 70 70 87 50 94 C30 87 14 70 14 48 V20 Z';

export default function Logo({ size = 96, pulse = false }) {
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!pulse) return undefined;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(scale, { toValue: 1.06, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [pulse, scale]);

  // As duas cópias coloridas ficam por baixo; o escudo de papel tapa o interior e deixa ver só as franjas.
  return (
    <Animated.View style={{ width: size, height: size, transform: [{ scale }] }} accessibilityLabel="Guardião Digital">
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Path d={SHIELD} transform="translate(-3 0)" fill="none" stroke={colors.danger} strokeOpacity={0.85} strokeWidth={4} />
        <Path d={SHIELD} transform="translate(3 0)" fill="none" stroke={colors.cyan} strokeOpacity={0.85} strokeWidth={4} />
        <Path d={SHIELD} fill={colors.bg} stroke={colors.text} strokeWidth={4} />
        <Path d="M30 31 H42 L48 25 M70 31 H58 L52 25 M30 66 H40 M70 66 H60" stroke={colors.borderStrong} strokeWidth={2} fill="none" />
        <Circle cx={30} cy={31} r={2.5} fill={colors.textMuted} />
        <Circle cx={70} cy={31} r={2.5} fill={colors.textMuted} />
        <Path d="M35 52 L46 63 L66 41" stroke={colors.text} strokeWidth={8} fill="none" strokeLinecap="square" />
      </Svg>
    </Animated.View>
  );
}
