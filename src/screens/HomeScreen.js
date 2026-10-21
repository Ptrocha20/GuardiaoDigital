/* Início: nível, streak, a próxima missão, a roleta do dia e uma dica. */

import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useAuth } from '../data/AuthContext';
import { useProgress } from '../data/ProgressContext';
import { PACKETS, SECTORS } from '../data/content';
import { currentStreak, dayKey, isUnlocked, levelInfo } from '../data/progression';
import { Button, Card, GlowCard, IconTile, Label, Pill, ProgressBar, Stars } from '../components/ui';
import LevelRing from '../components/LevelRing';
import Icon from '../components/Icon';
import { colors, space, type } from '../theme';

const TIPS = PACKETS.filter((p) => p.safe);

function tipOfTheDay() {
  const seed = dayKey().split('-').reduce((sum, n) => sum + Number(n), 0);
  return TIPS[seed % TIPS.length];
}

export default function HomeScreen({ onPlayQuiz, onOpen }) {
  const { user } = useAuth();
  const { progress, spinAvailable } = useProgress();
  const lvl = levelInfo(progress.xp);
  const streak = currentStreak(progress.streak);
  const next = SECTORS.find((s) => isUnlocked(progress, s.id) && (progress.stars[s.id] || 0) < 3) || SECTORS[0];
  const nextStars = progress.stars[next.id] || 0;
  const tip = tipOfTheDay();

  return (
    <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg, paddingBottom: space.xxl }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flex: 1 }}>
          <Label>// agente</Label>
          <Text style={type.title} numberOfLines={1}>Olá, {user.name}</Text>
        </View>
        <View style={{ flexDirection: 'row', gap: space.sm }}>
          <Pill icon="flame" color={streak ? colors.amber : colors.textFaint}>{streak}</Pill>
          <Pill icon="zap">{progress.xp}</Pill>
        </View>
      </View>

      <GlowCard color={colors.neon}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg }}>
          <LevelRing level={lvl.level} progress={lvl.progress} />
          <View style={{ flex: 1, gap: space.sm }}>
            <Label color={colors.neon}>Patente</Label>
            <Text style={type.title}>{lvl.rank}</Text>
            <ProgressBar value={lvl.progress} />
            <Text style={type.small}>{lvl.needed - lvl.into} XP para o nível {lvl.level + 1}</Text>
          </View>
        </View>
      </GlowCard>

      <View style={{ gap: space.sm }}>
        <Label>Próxima missão</Label>
        <Card accent={next.color} onPress={() => onPlayQuiz(next.id)}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
            <IconTile name={next.icon} color={next.color} size={52} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={type.heading}>{next.name}</Text>
              <Text style={type.small}>{next.tagline}</Text>
              <Stars count={nextStars} size={14} />
            </View>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: next.color, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="play" size={20} color={colors.onNeon} fill={colors.onNeon} />
            </View>
          </View>
        </Card>
      </View>

      <GlowCard color={colors.violet} onPress={spinAvailable ? () => onOpen('roulette') : undefined}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <IconTile name="dice" color={colors.violet} size={52} />
          <View style={{ flex: 1, gap: 4 }}>
            <Label color={colors.violet}>Roleta diária</Label>
            <Text style={type.heading}>{spinAvailable ? 'Gira e ganha XP a dobrar' : 'Já giraste hoje'}</Text>
            <Text style={type.small}>{spinAvailable ? 'Um setor ao calhas, recompensa x2.' : 'Volta amanhã para nova rodada.'}</Text>
          </View>
          {spinAvailable ? <Icon name="chevron" color={colors.violet} /> : <Icon name="check" color={colors.textFaint} />}
        </View>
      </GlowCard>

      <View style={{ gap: space.sm }}>
        <Label>Arcada</Label>
        <View style={{ flexDirection: 'row', gap: space.md }}>
          <Card containerStyle={{ flex: 1 }} style={{ flex: 1, gap: space.sm }} accent={colors.danger} onPress={() => onOpen('firewall')}>
            <IconTile name="shield" color={colors.danger} />
            <Text style={type.heading}>Firewall</Text>
            <Text style={type.small}>Recorde: {progress.best.firewall}</Text>
          </Card>
          <Card containerStyle={{ flex: 1 }} style={{ flex: 1, gap: space.sm }} accent={colors.cyan} onPress={() => onOpen('phishing')}>
            <IconTile name="mail" color={colors.cyan} />
            <Text style={type.heading}>Caça ao Phishing</Text>
            <Text style={type.small}>Recorde: {progress.best.phishing}</Text>
          </Card>
        </View>
      </View>

      <Card>
        <View style={{ flexDirection: 'row', gap: space.md }}>
          <Icon name="info" color={colors.cyan} />
          <View style={{ flex: 1, gap: 4 }}>
            <Label color={colors.cyan}>Dica do dia</Label>
            <Text style={type.heading}>{tip.text}</Text>
            <Text style={type.bodyMuted}>{tip.why}</Text>
          </View>
        </View>
      </Card>

      {progress.stats.games === 0 ? (
        <Button icon="play" onPress={() => onPlayQuiz('phishing')}>Primeira missão: Phishing</Button>
      ) : null}
    </ScrollView>
  );
}
