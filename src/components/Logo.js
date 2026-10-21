/* Marca do Guardião Digital: escudo néon com um circuito e um visto. */

import React, { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import { colors } from '../theme';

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

  /* O halo é desenhado no SVG (que sai 25 % para fora de cada lado): uma
     sombra na vista seria um quadrado na web e não aparece no Android. */
  const halo = size * 0.25;
  return (
    <Animated.View style={{ width: size, height: size, transform: [{ scale }] }} accessibilityLabel="Guardião Digital">
      <Svg width={size + halo * 2} height={size + halo * 2} viewBox="-25 -25 150 150" style={{ margin: -halo }}>
        <Defs>
          <LinearGradient id="shield" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={colors.neon} />
            <Stop offset="1" stopColor={colors.cyan} />
          </LinearGradient>
          <RadialGradient id="halo" cx="50" cy="50" r="72" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={colors.neon} stopOpacity="0.35" />
            <Stop offset="1" stopColor={colors.neon} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx={50} cy={50} r={72} fill="url(#halo)" />
        <Path d="M50 6 L86 20 V48 C86 70 70 87 50 94 C30 87 14 70 14 48 V20 Z" fill={colors.surface} stroke="url(#shield)" strokeWidth={4} strokeLinejoin="round" />
        <Path d="M30 31 H42 L48 25 M70 31 H58 L52 25 M30 66 H40 M70 66 H60" stroke={colors.borderStrong} strokeWidth={2} fill="none" strokeLinecap="round" />
        <Circle cx={30} cy={31} r={2.5} fill={colors.cyan} />
        <Circle cx={70} cy={31} r={2.5} fill={colors.cyan} />
        <Path d="M35 52 L46 63 L66 41" stroke="url(#shield)" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </Animated.View>
  );
}
