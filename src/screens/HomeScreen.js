/* Início: nível, streak, a próxima missão, a roleta do dia e uma dica. */

import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useAuth } from '../data/AuthContext';
import { useProgress } from '../data/ProgressContext';
import { PACKETS, SECTORS } from '../data/content';
import { currentStreak, dayKey, isUnlocked, levelInfo } from '../data/progression';
import { Block, Button, Card, Label, Pill, PressScale, ProgressBar, Row, Rows, Stars } from '../components/ui';
import LevelRing from '../components/LevelRing';
import Icon from '../components/Icon';
import { alpha, colors, fonts, radius, space, type } from '../theme';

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

  // O bilhete da roleta só é botão enquanto há giro disponível; depois fica apagado.
  const ticketStyle = {
    flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.sm,
    borderWidth: 1, borderStyle: 'dashed', borderColor: spinAvailable ? colors.violet : colors.borderStrong,
  };
  const ticket = (
    <>
      <Icon name="dice" size={26} color={colors.violet} />
      <View style={{ flex: 1, gap: 2 }}>
        <Label color={colors.violet}>Roleta diária</Label>
        <Text style={type.heading}>{spinAvailable ? 'Gira e ganha XP a dobrar' : 'Já giraste hoje'}</Text>
        <Text style={type.small}>{spinAvailable ? 'Um setor ao calhas, recompensa x2.' : 'Volta amanhã para nova rodada.'}</Text>
      </View>
      {spinAvailable ? <Icon name="chevron" color={colors.violet} /> : <Icon name="check" color={colors.textFaint} />}
    </>
  );

  return (
    <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.xl, paddingBottom: space.xxl }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md }}>
        <Text style={[type.title, { flex: 1, fontSize: 30, lineHeight: 34 }]} numberOfLines={1}>Olá, {user.name}</Text>
        <View style={{ flexDirection: 'row', gap: space.sm }}>
          <Pill icon="flame" color={streak ? colors.amber : colors.textFaint}>{streak}</Pill>
          <Pill icon="zap">{progress.xp}</Pill>
        </View>
      </View>

      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg }}>
        <LevelRing level={lvl.level} progress={lvl.progress} size={84} />
        <View style={{ flex: 1, gap: space.sm }}>
          <Label>Patente</Label>
          <Text style={type.title}>{lvl.rank}</Text>
          <ProgressBar value={lvl.progress} segments={20} />
          <Text style={type.small}>{lvl.needed - lvl.into} XP para o nível {lvl.level + 1}</Text>
        </View>
      </Card>

      <View style={{ gap: space.sm }}>
        <Label>Próxima missão</Label>
        <Block color={next.color} onPress={() => onPlayQuiz(next.id)} style={{ gap: space.xs }}>
          <Label color={colors.onNeon}>Setor {String(SECTORS.indexOf(next) + 1).padStart(2, '0')}</Label>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space.md }}>
            <View style={{ flex: 1, gap: space.xs }}>
              <Text style={[type.display, { fontSize: 40, lineHeight: 44, color: colors.onNeon }]}>{next.name}</Text>
              <Text style={[type.body, { fontFamily: fonts.sans[500], color: colors.onNeon }]}>{next.tagline}</Text>
              <Stars count={nextStars} size={16} color={colors.onNeon} empty={alpha(colors.onNeon, 0.3)} />
            </View>
            <View style={{ width: 48, height: 48, borderRadius: radius.sm, backgroundColor: colors.onNeon, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="play" size={20} color={next.color} fill={next.color} />
            </View>
          </View>
        </Block>
      </View>

      {spinAvailable
        ? <PressScale onPress={() => onOpen('roulette')} style={ticketStyle}>{ticket}</PressScale>
        : <View style={ticketStyle}>{ticket}</View>}

      <View style={{ gap: space.sm }}>
        <Label>Arcada</Label>
        <Rows>
          <Row icon="shield" color={colors.danger} title="Firewall" subtitle={`Recorde: ${progress.best.firewall}`} onPress={() => onOpen('firewall')} />
          <Row icon="mail" color={colors.cyan} title="Caça ao Phishing" subtitle={`Recorde: ${progress.best.phishing}`} onPress={() => onOpen('phishing')} />
        </Rows>
      </View>

      <View style={{ gap: space.xs }}>
        <Label color={colors.cyan}>Dica do dia</Label>
        <Text style={[type.heading, { fontSize: 20, lineHeight: 27 }]}>{tip.text}</Text>
        <Text style={type.bodyMuted}>{tip.why}</Text>
      </View>

      {progress.stats.games === 0 ? (
        <Button icon="play" onPress={() => onPlayQuiz('phishing')}>Primeira missão: Phishing</Button>
      ) : null}
    </ScrollView>
  );
}
