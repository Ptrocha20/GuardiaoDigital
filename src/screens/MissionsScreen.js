/* Missões: o caminho dos 5 setores (cada um abre com 1 estrela no anterior) e a arcada. */

import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useProgress } from '../data/ProgressContext';
import { SECTORS } from '../data/content';
import { isUnlocked, totalStars } from '../data/progression';
import { Card, IconTile, Label, Pill, PressScale, Stars } from '../components/ui';
import Icon from '../components/Icon';
import { alpha, colors, fonts, glow, radius, space, type } from '../theme';

function SectorNode({ sector, index, stars, unlocked, onPress }) {
  const left = index % 2 === 0;
  return (
    <View style={{ flexDirection: left ? 'row' : 'row-reverse', alignItems: 'center', gap: space.md }}>
      <PressScale
        onPress={unlocked ? onPress : undefined}
        disabled={!unlocked}
        accessibilityLabel={unlocked ? `${sector.name}, ${stars} estrelas` : `${sector.name}, bloqueado`}
        style={[{
          width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center',
          backgroundColor: unlocked ? alpha(sector.color, 0.16) : colors.surface,
          borderWidth: 2, borderColor: unlocked ? sector.color : colors.border,
        }, unlocked && glow(sector.color, 0.6)]}
      >
        <Icon name={unlocked ? sector.icon : 'lock'} size={34} color={unlocked ? sector.color : colors.textFaint} />
      </PressScale>
      <View style={{ flex: 1, alignItems: left ? 'flex-start' : 'flex-end', gap: 4 }}>
        <Text style={{ fontFamily: fonts.mono[500], fontSize: 11, color: unlocked ? sector.color : colors.textFaint, letterSpacing: 1.5 }}>
          SETOR {String(index + 1).padStart(2, '0')}
        </Text>
        <Text style={[type.heading, !unlocked && { color: colors.textFaint }]}>{sector.name}</Text>
        <Text style={[type.small, { textAlign: left ? 'left' : 'right' }]}>
          {unlocked ? sector.tagline : 'Ganha 1 estrela no setor anterior'}
        </Text>
        {unlocked ? <Stars count={stars} size={14} /> : null}
      </View>
    </View>
  );
}

function ArcadeRow({ icon, color, title, subtitle, onPress, badge }) {
  return (
    <Card accent={color} onPress={onPress}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        <IconTile name={icon} color={color} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={type.heading}>{title}</Text>
          <Text style={type.small}>{subtitle}</Text>
        </View>
        {badge}
        <Icon name="chevron" color={colors.textMuted} />
      </View>
    </Card>
  );
}

export default function MissionsScreen({ onPlayQuiz, onOpen }) {
  const { progress, spinAvailable } = useProgress();
  const stars = totalStars(progress);

  return (
    <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg, paddingBottom: space.xxl }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <View>
          <Label>// mapa da rede</Label>
          <Text style={type.title}>Missões</Text>
        </View>
        <Pill icon="star" color={colors.amber}>{stars}/15</Pill>
      </View>

      <View style={{ paddingVertical: space.sm }}>
        <View style={{ gap: space.xl }}>
          {SECTORS.map((sector, i) => (
            <SectorNode
              key={sector.id} sector={sector} index={i}
              stars={progress.stars[sector.id] || 0}
              unlocked={isUnlocked(progress, sector.id)}
              onPress={() => onPlayQuiz(sector.id)}
            />
          ))}
        </View>
      </View>

      <View style={{ gap: space.md, marginTop: space.md }}>
        <Label>Arcada</Label>
        <ArcadeRow icon="shield" color={colors.danger} title="Firewall" subtitle="Deixa passar o seguro, bloqueia o perigoso" onPress={() => onOpen('firewall')}
          badge={progress.best.firewall ? <Pill color={colors.danger}>{progress.best.firewall}</Pill> : null} />
        <ArcadeRow icon="mail" color={colors.cyan} title="Caça ao Phishing" subtitle="Legítima ou burla? Decide." onPress={() => onOpen('phishing')}
          badge={progress.best.phishing ? <Pill color={colors.cyan}>{progress.best.phishing}/8</Pill> : null} />
        <ArcadeRow icon="dice" color={colors.violet} title="Roleta diária" subtitle={spinAvailable ? 'XP a dobrar hoje' : 'Volta amanhã'} onPress={() => onOpen('roulette')}
          badge={spinAvailable ? <View style={{ width: 10, height: 10, borderRadius: radius.pill, backgroundColor: colors.violet }} /> : null} />
      </View>
    </ScrollView>
  );
}
