/* Perfil: identidade, estatísticas, conquistas e definições da conta. */

import React, { useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import * as auth from '../data/auth';
import { useAuth } from '../data/AuthContext';
import { useProgress } from '../data/ProgressContext';
import { ACHIEVEMENTS, currentStreak, levelInfo, totalStars } from '../data/progression';
import { nameError } from '../data/validation';
import { Button, Card, Field, Label, Readout } from '../components/ui';
import Icon from '../components/Icon';
import { alpha, colors, fonts, radius, space, type } from '../theme';

/* Grelha de 3 colunas desenhada com linhas finas: cada célula fecha a direita e o fundo. */
function Grid({ children }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', borderTopWidth: 1, borderLeftWidth: 1, borderColor: colors.border }}>
      {children}
    </View>
  );
}

const cell = { width: '33.333%', padding: space.md, borderRightWidth: 1, borderBottomWidth: 1, borderColor: colors.border };

function Stat({ label, value, color = colors.text }) {
  return <Readout value={value} label={label} color={color} style={cell} />;
}

function Medal({ achievement, earned }) {
  return (
    <View
      style={[cell, { gap: space.sm, minHeight: 104, backgroundColor: earned ? alpha(colors.amber, 0.06) : 'transparent' }]}
      accessibilityLabel={`${achievement.title}: ${achievement.desc}${earned ? '' : ' (por desbloquear)'}`}
    >
      <Icon name={earned ? achievement.icon : 'lock'} size={24} color={earned ? colors.amber : colors.textFaint} />
      <Text style={[type.small, { color: earned ? colors.text : colors.textMuted }]} numberOfLines={2}>{achievement.title}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const { progress, reset } = useProgress();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [error, setError] = useState(null);
  const lvl = levelInfo(progress.xp);
  const accuracy = progress.stats.answered ? Math.round((progress.stats.correct / progress.stats.answered) * 100) : 0;

  async function saveName() {
    const invalid = nameError(name);
    if (invalid) return setError(invalid);
    try { await auth.updateName(name.trim()); setEditing(false); setError(null); } catch (e) { setError(e.message); }
  }

  function confirmReset() {
    Alert.alert('Repor progresso?', 'Perdes o XP, as estrelas e as conquistas. Não dá para desfazer.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Repor', style: 'destructive', onPress: reset },
    ]);
  }

  return (
    <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.xl, paddingBottom: space.xxl }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg, paddingTop: space.sm }}>
        <View style={{ width: 76, height: 76, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.text }}>
          <Text style={{ fontFamily: fonts.display[900], fontSize: 48, lineHeight: 52, color: colors.onNeon }}>{user.name.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={type.title} numberOfLines={2}>{user.name}</Text>
          <Text style={[type.small, { fontFamily: fonts.mono[400] }]} numberOfLines={1}>{user.email}</Text>
          <View style={{ flexDirection: 'row', gap: space.sm, alignItems: 'center' }}>
            <Label color={colors.text}>{lvl.rank}</Label>
            <Label>· nível {lvl.level}</Label>
          </View>
        </View>
      </View>

      <Grid>
        <Stat label="XP total" value={progress.xp} color={colors.neon} />
        <Stat label="Precisão" value={`${accuracy}%`} color={colors.cyan} />
        <Stat label="Estrelas" value={`${totalStars(progress)}/15`} color={colors.amber} />
        <Stat label="Streak" value={currentStreak(progress.streak)} />
        <Stat label="Jogos" value={progress.stats.games} />
        <Stat label="Recorde Firewall" value={progress.best.firewall} color={colors.danger} />
      </Grid>

      <View style={{ gap: space.md }}>
        <Label>Conquistas · {progress.achievements.length}/{ACHIEVEMENTS.length}</Label>
        <Grid>
          {ACHIEVEMENTS.map((a) => <Medal key={a.id} achievement={a} earned={progress.achievements.includes(a.id)} />)}
        </Grid>
      </View>

      <View style={{ gap: space.md }}>
        <Label>Conta</Label>
        {editing ? (
          <Card style={{ gap: space.md }}>
            <Field label="Nome de agente" value={name} onChangeText={setName} autoCapitalize="words" error={error} />
            <View style={{ flexDirection: 'row', gap: space.md }}>
              <Button variant="secondary" style={{ flex: 1 }} onPress={() => { setEditing(false); setName(user.name); setError(null); }}>Cancelar</Button>
              <Button style={{ flex: 1 }} onPress={saveName}>Guardar</Button>
            </View>
          </Card>
        ) : (
          <Button variant="secondary" icon="pencil" onPress={() => setEditing(true)}>Mudar nome</Button>
        )}
        <Button variant="secondary" icon="logout" onPress={signOut}>Terminar sessão</Button>
        <Button variant="danger" onPress={confirmReset}>Repor progresso</Button>
        <Text style={[type.small, { color: colors.textFaint }]}>
          {auth.AUTH_MODE === 'supabase' ? 'Progresso guardado na nuvem' : 'Modo local: progresso só neste telemóvel'}
        </Text>
      </View>
    </ScrollView>
  );
}
