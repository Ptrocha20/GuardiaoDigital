/* Perfil: identidade, estatísticas, conquistas e definições da conta. */

import React, { useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import * as auth from '../data/auth';
import { useAuth } from '../data/AuthContext';
import { useProgress } from '../data/ProgressContext';
import { ACHIEVEMENTS, currentStreak, levelInfo, totalStars } from '../data/progression';
import { nameError } from '../data/validation';
import { Button, Card, Field, Label } from '../components/ui';
import Icon from '../components/Icon';
import { alpha, colors, fonts, glow, radius, space, type } from '../theme';

function Stat({ label, value, color = colors.text }) {
  return (
    <Card style={{ flex: 1, minWidth: '45%', gap: 4, padding: space.md }}>
      <Text style={{ fontFamily: fonts.mono[700], fontSize: 24, color }}>{value}</Text>
      <Text style={type.small}>{label}</Text>
    </Card>
  );
}

function Medal({ achievement, earned }) {
  return (
    <View style={{ width: '31%', alignItems: 'center', gap: 6, opacity: earned ? 1 : 0.4 }}
      accessibilityLabel={`${achievement.title}: ${achievement.desc}${earned ? '' : ' (por desbloquear)'}`}>
      <View style={[{
        width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center',
        backgroundColor: earned ? alpha(colors.amber, 0.15) : colors.surface,
        borderWidth: 2, borderColor: earned ? colors.amber : colors.border,
      }, earned && glow(colors.amber, 0.5)]}>
        <Icon name={earned ? achievement.icon : 'lock'} size={26} color={earned ? colors.amber : colors.textFaint} />
      </View>
      <Text style={[type.small, { textAlign: 'center', color: earned ? colors.text : colors.textMuted }]} numberOfLines={2}>{achievement.title}</Text>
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
    <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg, paddingBottom: space.xxl }}>
      <View style={{ alignItems: 'center', gap: space.sm, paddingTop: space.md }}>
        <View style={[{
          width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center',
          backgroundColor: alpha(colors.neon, 0.12), borderWidth: 2, borderColor: colors.neon,
        }, glow(colors.neon, 0.6)]}>
          <Text style={{ fontFamily: fonts.sans[700], fontSize: 40, color: colors.neon }}>{user.name.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={type.title}>{user.name}</Text>
        <Text style={type.small}>{user.email}</Text>
        <View style={{ flexDirection: 'row', gap: space.sm, alignItems: 'center' }}>
          <Label color={colors.neon}>{lvl.rank}</Label>
          <Label>· nível {lvl.level}</Label>
        </View>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>
        <Stat label="XP total" value={progress.xp} color={colors.neon} />
        <Stat label="Precisão" value={`${accuracy}%`} color={colors.cyan} />
        <Stat label="Estrelas" value={`${totalStars(progress)}/15`} color={colors.amber} />
        <Stat label="Streak" value={`${currentStreak(progress.streak)} 🔥`} />
        <Stat label="Jogos" value={progress.stats.games} />
        <Stat label="Recorde Firewall" value={progress.best.firewall} color={colors.danger} />
      </View>

      <View style={{ gap: space.md }}>
        <Label>Conquistas · {progress.achievements.length}/{ACHIEVEMENTS.length}</Label>
        <Card>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: space.lg }}>
            {ACHIEVEMENTS.map((a) => <Medal key={a.id} achievement={a} earned={progress.achievements.includes(a.id)} />)}
          </View>
        </Card>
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
        <Text style={[type.small, { textAlign: 'center', color: colors.textFaint }]}>
          {auth.AUTH_MODE === 'supabase' ? 'Progresso guardado na nuvem' : 'Modo local: progresso só neste telemóvel'}
        </Text>
      </View>
      <View style={{ height: radius.sm }} />
    </ScrollView>
  );
}
