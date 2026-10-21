/* ============================================================
   Roleta diária: sorteia um setor e o quiz desse setor dá XP a dobrar.
   O setor é escolhido primeiro e a rotação é calculada para essa fatia
   parar debaixo do ponteiro — o que se vê é sempre o que se joga.
   ============================================================ */

import React, { useRef, useState } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Svg, { Circle, Path } from 'react-native-svg';
import { SECTORS } from '../../data/content';
import { useProgress } from '../../data/ProgressContext';
import { Block, Button, GameHeader, Label } from '../../components/ui';
import Icon from '../../components/Icon';
import { alpha, colors, space, type } from '../../theme';

const SIZE = 300;
const R = SIZE / 2;
const SLICE = 360 / SECTORS.length;

// Ângulos em graus a partir do topo, no sentido dos ponteiros do relógio.
const point = (deg, r) => {
  const rad = (deg * Math.PI) / 180;
  return [R + r * Math.sin(rad), R - r * Math.cos(rad)];
};

function slicePath(k) {
  const [x1, y1] = point(k * SLICE, R - 4);
  const [x2, y2] = point((k + 1) * SLICE, R - 4);
  return `M${R} ${R} L${x1} ${y1} A${R - 4} ${R - 4} 0 0 1 ${x2} ${y2} Z`;
}

export default function RouletteScreen({ onBack, onPlay }) {
  const { spinAvailable } = useProgress();
  const rotation = useRef(new Animated.Value(0)).current;
  const [spinning, setSpinning] = useState(false);
  const [picked, setPicked] = useState(null);

  function spin() {
    const k = Math.floor(Math.random() * SECTORS.length);
    const jitter = (Math.random() - 0.5) * SLICE * 0.6;
    const target = 360 * 6 - (k * SLICE + SLICE / 2) + jitter;
    setSpinning(true);
    setPicked(null);
    rotation.setValue(0);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    Animated.timing(rotation, { toValue: target, duration: 4200, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(() => {
      setSpinning(false);
      setPicked(SECTORS[k]);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    });
  }

  return (
    <View style={{ flex: 1 }}>
      <GameHeader title="Roleta diária" onBack={onBack} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.lg, gap: space.xl }}>
        <View style={{ alignSelf: 'stretch', gap: space.xs }}>
          <Label color={colors.violet}>XP a dobrar</Label>
          <Text style={type.title}>{spinAvailable ? 'Gira para escolher a missão de hoje' : 'Já usaste a roleta hoje'}</Text>
        </View>

        <View style={{ width: SIZE, height: SIZE + 18, alignItems: 'center' }}>
          {/* Ponteiro */}
          <View style={{ zIndex: 2, width: 0, height: 0, borderLeftWidth: 14, borderRightWidth: 14, borderTopWidth: 24, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: colors.text, marginBottom: -6 }} />
          <Animated.View style={{
            width: SIZE, height: SIZE, borderRadius: R,
            transform: [{ rotate: rotation.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'] }) }],
          }}>
            <Svg width={SIZE} height={SIZE}>
              <Circle cx={R} cy={R} r={R - 1} fill={colors.surface} stroke={colors.borderStrong} strokeWidth={2} />
              {SECTORS.map((s, k) => (
                <Path key={s.id} d={slicePath(k)} fill={alpha(s.color, 0.18)} stroke={s.color} strokeWidth={1} />
              ))}
              <Circle cx={R} cy={R} r={34} fill={colors.bg} stroke={colors.violet} strokeWidth={1.5} />
            </Svg>
            {SECTORS.map((s, k) => {
              const angle = k * SLICE + SLICE / 2;
              const [x, y] = point(angle, R * 0.64);
              return (
                <View key={s.id} style={{ position: 'absolute', left: x - 18, top: y - 18, width: 36, height: 36, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: `${angle}deg` }] }}>
                  <Icon name={s.icon} size={28} color={s.color} />
                </View>
              );
            })}
            <View style={{ position: 'absolute', left: R - 14, top: R - 14 }}>
              <Icon name="dice" size={28} color={colors.violet} />
            </View>
          </Animated.View>
        </View>

        {picked ? (
          <Block color={picked.color} style={{ alignSelf: 'stretch' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
              <View style={{ flex: 1, gap: space.xs }}>
                <Label color={colors.onNeon}>Missão sorteada</Label>
                <Text style={[type.display, { fontSize: 40, lineHeight: 44, color: colors.onNeon }]}>{picked.name}</Text>
              </View>
              <Icon name={picked.icon} size={36} color={colors.onNeon} />
            </View>
          </Block>
        ) : null}

        <View style={{ alignSelf: 'stretch' }}>
          {picked ? (
            <Button color={picked.color} icon="zap" onPress={() => onPlay(picked.id, spinAvailable)}>
              {spinAvailable ? 'Jogar com XP x2' : 'Jogar (sem bónus)'}
            </Button>
          ) : (
            <Button color={colors.violet} icon="spin" onPress={spin} loading={spinning}>Girar a roleta</Button>
          )}
          {!spinAvailable && !picked ? (
            <Text style={[type.small, { marginTop: space.sm }]}>Podes girar à mesma, mas o bónus volta amanhã.</Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}
