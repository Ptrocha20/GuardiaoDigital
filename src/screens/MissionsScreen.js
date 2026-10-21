/* Missões: o caminho dos 5 setores (cada um abre com 1 estrela no anterior) e a arcada. */

import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useProgress } from '../data/ProgressContext';
import { SECTORS } from '../data/content';
import { isUnlocked, totalStars } from '../data/progression';
import { Glitch, Label, Pill, PressScale, Row, Rows, Stars } from '../components/ui';
import Icon from '../components/Icon';
import { colors, radius, space, type } from '../theme';

const NODE = 44;

/* Um nó quadrado na linha do caminho; a fila inteira é o botão. O troço até ao
   nó seguinte acende quando esse setor já está aberto. */
function SectorNode({ sector, index, stars, unlocked, onPress, link }) {
  const tint = unlocked ? sector.color : colors.textFaint;
  return (
    <PressScale
      onPress={unlocked ? onPress : undefined}
      disabled={!unlocked}
      accessibilityLabel={unlocked ? `${sector.name}, ${stars} estrelas` : `${sector.name}, bloqueado`}
      style={{ flexDirection: 'row', gap: space.lg, paddingVertical: space.md }}
    >
      {link ? (
        <View style={{
          position: 'absolute', left: NODE / 2 - 0.5, width: 1, top: space.md + NODE, bottom: -space.md,
          backgroundColor: link === 'lit' ? colors.textMuted : colors.borderStrong,
        }} />
      ) : null}
      <View style={{
        width: NODE, height: NODE, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center',
        backgroundColor: colors.bg, borderWidth: 1.5, borderColor: unlocked ? sector.color : colors.borderStrong,
      }}>
        <Icon name={unlocked ? sector.icon : 'lock'} size={20} color={tint} />
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <Label color={tint}>Setor {String(index + 1).padStart(2, '0')}</Label>
        <Text style={[type.title, !unlocked && { color: colors.textFaint }]}>{sector.name}</Text>
        <Text style={type.small}>{unlocked ? sector.tagline : 'Ganha 1 estrela no setor anterior'}</Text>
        {unlocked ? <Stars count={stars} size={14} /> : null}
      </View>
    </PressScale>
  );
}

export default function MissionsScreen({ onPlayQuiz, onOpen }) {
  const { progress, spinAvailable } = useProgress();
  const stars = totalStars(progress);

  return (
    <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg, paddingBottom: space.xxl }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <Glitch style={type.display} offset={3}>Missões</Glitch>
        <View style={{ paddingBottom: space.md }}>
          <Pill icon="star" color={colors.amber}>{stars}/15</Pill>
        </View>
      </View>

      <View>
        {SECTORS.map((sector, i) => {
          const next = SECTORS[i + 1];
          return (
            <SectorNode
              key={sector.id} sector={sector} index={i}
              stars={progress.stars[sector.id] || 0}
              unlocked={isUnlocked(progress, sector.id)}
              link={next ? (isUnlocked(progress, next.id) ? 'lit' : 'dark') : null}
              onPress={() => onPlayQuiz(sector.id)}
            />
          );
        })}
      </View>

      <View style={{ gap: space.sm, marginTop: space.md }}>
        <Label>Arcada</Label>
        <Rows>
          <Row icon="shield" color={colors.danger} title="Firewall" subtitle="Deixa passar o seguro, bloqueia o perigoso" onPress={() => onOpen('firewall')}
            right={progress.best.firewall ? <Pill color={colors.danger}>{progress.best.firewall}</Pill> : null} />
          <Row icon="mail" color={colors.cyan} title="Caça ao Phishing" subtitle="Legítima ou burla? Decide." onPress={() => onOpen('phishing')}
            right={progress.best.phishing ? <Pill color={colors.cyan}>{progress.best.phishing}/8</Pill> : null} />
          <Row icon="dice" color={colors.violet} title="Roleta diária" subtitle={spinAvailable ? 'XP a dobrar hoje' : 'Volta amanhã'} onPress={() => onOpen('roulette')}
            right={spinAvailable ? <View style={{ width: 8, height: 8, backgroundColor: colors.violet }} /> : null} />
        </Rows>
      </View>
    </ScrollView>
  );
}
