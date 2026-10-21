/* Resultado de qualquer jogo: XP ganho (a contar), estrelas, subida de nível e conquistas novas. */

import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, ScrollView, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { sectorById } from '../../data/content';
import { achievementById, levelInfo, RANKS } from '../../data/progression';
import { Button, Card, GlowCard, IconTile, Label } from '../../components/ui';
import Icon from '../../components/Icon';
import { alpha, colors, fonts, space, type } from '../../theme';

function headline(result) {
  const ratio = result.total ? result.correct / result.total : 0;
  if (result.game === 'firewall') {
    if (result.score >= 150) return ['Firewall lendária', 'Nenhum pacote perigoso te escapou.'];
    if (result.score >= 60) return ['Rede protegida', 'Bom trabalho. Mais rápido para o recorde!'];
    return ['A rede caiu', 'Lê com calma as lições e tenta outra vez.'];
  }
  if (ratio === 1) return ['Missão perfeita!', 'Não deixaste passar uma ameaça.'];
  if (ratio >= 0.75) return ['Missão cumprida', 'Estás a ganhar instinto de guardião.'];
  if (ratio >= 0.5) return ['Passaste à justa', 'Revê as explicações e volta para as 3 estrelas.'];
  return ['Missão falhada', 'Faz parte. Cada erro é uma burla que já não te apanha.'];
}

function BigStar({ filled, delay }) {
  const scale = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.delay(delay),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 10, bounciness: 14 }),
    ]).start();
  }, [delay, scale]);
  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Icon name="star" size={filled ? 56 : 44} color={filled ? colors.amber : colors.borderStrong} fill={filled ? colors.amber : 'none'} />
    </Animated.View>
  );
}

function useCountUp(target, duration = 1100) {
  const value = useRef(new Animated.Value(0)).current;
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const id = value.addListener(({ value: v }) => setShown(Math.round(v)));
    Animated.timing(value, { toValue: target, duration, easing: Easing.out(Easing.cubic), useNativeDriver: false, delay: 300 }).start();
    return () => value.removeListener(id);
  }, [target, duration, value]);
  return shown;
}

export default function ResultScreen({ result, summary, xpTotal, onAgain, onDone }) {
  const [title, subtitle] = headline(result);
  const xp = useCountUp(summary.xpGained);
  const sector = result.sectorId ? sectorById(result.sectorId) : null;
  const accent = sector?.color || (result.game === 'firewall' ? colors.danger : colors.cyan);
  const lvl = levelInfo(xpTotal);

  useEffect(() => {
    const good = !result.total || result.correct / result.total >= 0.5;
    Haptics.notificationAsync(good ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning).catch(() => {});
  }, [result]);

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, padding: space.xl, gap: space.lg, justifyContent: 'center' }}>
      <View style={{ alignItems: 'center', gap: space.sm }}>
        <Label color={accent}>{sector ? sector.name : result.game === 'firewall' ? 'Firewall' : 'Caça ao Phishing'}</Label>
        <Text style={[type.display, { textAlign: 'center' }]}>{title}</Text>
        <Text style={[type.bodyMuted, { textAlign: 'center' }]}>{subtitle}</Text>
      </View>

      {summary.stars !== null ? (
        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: space.md, height: 70 }}>
          {[0, 1, 2].map((i) => <BigStar key={i} filled={i < summary.stars} delay={400 + i * 250} />)}
        </View>
      ) : null}

      <View style={{ flexDirection: 'row', gap: space.md }}>
        <Card style={{ flex: 1, alignItems: 'center', gap: 4 }}>
          <Text style={{ fontFamily: fonts.mono[700], fontSize: 28, color: colors.text }}>
            {result.game === 'firewall' ? result.score : `${result.correct}/${result.total}`}
          </Text>
          <Text style={type.small}>{result.game === 'firewall' ? 'pontos' : 'certas'}</Text>
        </Card>
        <Card style={{ flex: 1, alignItems: 'center', gap: 4 }} accent={colors.neon}>
          <Text style={{ fontFamily: fonts.mono[700], fontSize: 28, color: colors.neon }}>+{xp}</Text>
          <Text style={type.small}>XP{result.doubleXp ? ' (x2)' : ''}</Text>
        </Card>
      </View>

      {summary.levelUp ? (
        <GlowCard color={colors.neon}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
            <IconTile name="sparkles" color={colors.neon} size={52} />
            <View style={{ flex: 1 }}>
              <Label color={colors.neon}>Subiste de nível!</Label>
              <Text style={type.title}>Nível {summary.levelUp}</Text>
              <Text style={type.small}>Patente: {lvl.rank}{RANKS.indexOf(lvl.rank) > 0 && summary.levelUp % 2 === 1 ? ' (nova!)' : ''}</Text>
            </View>
          </View>
        </GlowCard>
      ) : null}

      {summary.newAchievements.map((id) => {
        const a = achievementById(id);
        return (
          <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: 18, borderWidth: 1, borderColor: alpha(colors.amber, 0.5), backgroundColor: alpha(colors.amber, 0.08) }}>
            <IconTile name={a.icon} color={colors.amber} />
            <View style={{ flex: 1 }}>
              <Label color={colors.amber}>Conquista desbloqueada</Label>
              <Text style={type.heading}>{a.title}</Text>
              <Text style={type.small}>{a.desc}</Text>
            </View>
          </View>
        );
      })}

      <View style={{ gap: space.md, marginTop: space.md }}>
        <Button color={accent} icon="spin" onPress={onAgain}>Jogar outra vez</Button>
        <Button variant="secondary" onPress={onDone}>Continuar</Button>
      </View>
    </ScrollView>
  );
}
