/* ============================================================
   Firewall — a evolução do antigo "Defesa da Rede".
   Pacotes descem em direção ao núcleo, cada um com um hábito digital.
   Permitir os seguros, bloquear os perigosos. Errar ou deixar chegar ao
   núcleo custa uma vida. Acertos seguidos sobem o multiplicador, e os
   pacotes vão ficando mais rápidos.
   ============================================================ */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { PACKETS, shuffle } from '../../data/content';
import { Button, GameHeader, Label, Pill, PressScale } from '../../components/ui';
import Icon from '../../components/Icon';
import { alpha, colors, fonts, glow, radius, space, type } from '../../theme';

const LIVES = 3;
const START_MS = 7000;
const MIN_MS = 3200;
const STEP_MS = 260;
const PACKET_H = 112;
const CORE_H = 86;

function Intro({ onStart, best }) {
  return (
    <View style={{ flex: 1, padding: space.xl, justifyContent: 'center', gap: space.xl }}>
      <View style={[{ alignSelf: 'center', width: 112, height: 112, borderRadius: 56, alignItems: 'center', justifyContent: 'center', backgroundColor: alpha(colors.danger, 0.12), borderWidth: 2, borderColor: colors.danger }, glow(colors.danger, 0.6)]}>
        <Icon name="shield" size={52} color={colors.danger} />
      </View>
      <View style={{ gap: space.sm, alignItems: 'center' }}>
        <Text style={type.display}>Firewall</Text>
        <Text style={[type.bodyMuted, { textAlign: 'center' }]}>Tu és a firewall. Cada pacote traz um hábito digital.</Text>
      </View>
      <View style={{ gap: space.md }}>
        {[
          ['check', colors.neon, 'Permitir os hábitos seguros'],
          ['x', colors.danger, 'Bloquear os perigosos'],
          ['heart', colors.danger, '3 vidas: erros e pacotes que chegam ao núcleo custam uma'],
          ['zap', colors.amber, 'Acertos seguidos multiplicam os pontos'],
        ].map(([icon, color, text]) => (
          <View key={text} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
            <Icon name={icon} color={color} />
            <Text style={[type.body, { flex: 1 }]}>{text}</Text>
          </View>
        ))}
      </View>
      <View style={{ gap: space.sm }}>
        <Button color={colors.danger} icon="play" onPress={onStart}>Ativar firewall</Button>
        {best ? <Text style={[type.small, { textAlign: 'center' }]}>O teu recorde: {best}</Text> : null}
      </View>
    </View>
  );
}

export default function FirewallScreen({ onBack, onFinish, best }) {
  const queue = useMemo(() => shuffle(PACKETS), []);
  const [started, setStarted] = useState(false);
  const [i, setI] = useState(0);
  const [lives, setLives] = useState(LIVES);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [feedback, setFeedback] = useState(null); // { kind: 'ok'|'bad'|'breach', text }
  const [trackH, setTrackH] = useState(0);

  const fall = useRef(new Animated.Value(0)).current;
  const exit = useRef(new Animated.Value(0)).current;
  const shake = useRef(new Animated.Value(0)).current;
  const corePulse = useRef(new Animated.Value(0)).current;
  const busy = useRef(false);
  const stats = useRef({ score: 0, correct: 0, decided: 0 });
  const livesRef = useRef(LIVES);
  const pending = useRef(null);

  // Quem sai a meio não pode receber o resultado depois.
  useEffect(() => () => clearTimeout(pending.current), []);

  const packet = queue[i % queue.length];
  const multiplier = Math.min(1 + Math.floor(streak / 3), 4);
  const duration = Math.max(MIN_MS, START_MS - i * STEP_MS);

  const finish = useCallback(() => {
    const s = stats.current;
    onFinish({ game: 'firewall', score: s.score, correct: s.correct, total: s.decided });
  }, [onFinish]);

  const hurt = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    Animated.sequence([10, -10, 7, -7, 0].map((x) => Animated.timing(shake, { toValue: x, duration: 50, useNativeDriver: true }))).start();
    Animated.sequence([
      Animated.timing(corePulse, { toValue: 1, duration: 120, useNativeDriver: true }),
      Animated.timing(corePulse, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();
  }, [shake, corePulse]);

  /* Passa ao pacote seguinte depois de mostrar o resultado (mais tempo quando há lição). */
  const advance = useCallback((delay) => {
    pending.current = setTimeout(() => {
      setFeedback(null);
      if (livesRef.current <= 0 || stats.current.decided >= queue.length) return finish();
      setI((n) => n + 1);
    }, delay);
  }, [finish, queue.length]);

  const loseLife = useCallback((nextFeedback) => {
    hurt();
    setStreak(0);
    setFeedback(nextFeedback);
    livesRef.current -= 1;
    setLives(livesRef.current);
    advance(2200);
  }, [hurt, advance]);

  const breach = useCallback(() => {
    if (busy.current) return;
    busy.current = true;
    stats.current.decided += 1;
    loseLife(packet.safe
      ? { kind: 'breach', title: 'Tempo esgotado', text: `Era seguro: devias tê-lo permitido. ${packet.why}` }
      : { kind: 'breach', title: 'Brecha no núcleo!', text: `Era perigoso e entrou na rede. ${packet.why}` });
  }, [packet, loseLife]);

  // Cada pacote novo cai do topo; se chegar ao fundo sem decisão, é uma brecha.
  useEffect(() => {
    if (!started || !trackH) return undefined;
    busy.current = false;
    fall.setValue(0);
    exit.setValue(0);
    const run = Animated.timing(fall, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true });
    run.start(({ finished }) => { if (finished) breach(); });
    return () => run.stop();
    // breach muda com o pacote; o efeito só deve reiniciar quando o pacote muda.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, started, trackH]);

  function decide(allow) {
    if (busy.current) return;
    busy.current = true;
    fall.stopAnimation();
    stats.current.decided += 1;
    const right = allow === packet.safe;
    Animated.timing(exit, { toValue: 1, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();

    if (right) {
      const gained = 10 * multiplier;
      stats.current.score += gained;
      stats.current.correct += 1;
      setScore((s) => s + gained);
      setCorrect((c) => c + 1);
      setStreak((s) => s + 1);
      Haptics.impactAsync(allow ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
      setFeedback({ kind: 'ok', text: `+${gained}${multiplier > 1 ? `  ·  x${multiplier}` : ''}` });
      advance(650);
    } else {
      loseLife({ kind: 'bad', text: packet.safe ? `Era um hábito seguro. ${packet.why}` : `Era perigoso! ${packet.why}` });
    }
  }

  if (!started) {
    return (
      <View style={{ flex: 1 }}>
        <GameHeader title="Firewall" onBack={onBack} />
        <Intro best={best} onStart={() => setStarted(true)} />
      </View>
    );
  }

  const travel = Math.max(0, trackH - PACKET_H - CORE_H - space.lg);
  const fbColor = feedback?.kind === 'ok' ? colors.neon : colors.danger;
  // Bloquear: o pacote encolhe e desaparece. Permitir: desce para o núcleo.
  const lastAllow = feedback?.kind === 'ok' ? packet.safe : null;

  return (
    <Animated.View style={{ flex: 1, transform: [{ translateX: shake }] }}>
      <GameHeader
        title="Firewall" onBack={onBack}
        right={<Pill icon="zap" color={multiplier > 1 ? colors.amber : colors.neon}>{score}</Pill>}
      />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.lg }}>
        <View style={{ flexDirection: 'row', gap: 6 }} accessibilityLabel={`${lives} vidas`}>
          {Array.from({ length: LIVES }, (_, n) => (
            <Icon key={n} name="heart" size={22} color={n < lives ? colors.danger : colors.borderStrong} fill={n < lives ? colors.danger : 'none'} />
          ))}
        </View>
        <Label color={multiplier > 1 ? colors.amber : colors.textMuted}>Combo x{multiplier} · pacote {i + 1}</Label>
      </View>

      <View style={{ flex: 1, margin: space.lg, marginBottom: space.md }} onLayout={(e) => setTrackH(e.nativeEvent.layout.height)}>
        {/* Pista */}
        <View style={{ position: 'absolute', top: 0, bottom: CORE_H / 2, left: '50%', width: 2, marginLeft: -1, backgroundColor: alpha(colors.cyan, 0.2) }} />

        {trackH ? (
          <Animated.View style={{
            position: 'absolute', left: 0, right: 0, height: PACKET_H,
            opacity: exit.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
            transform: [
              { translateY: Animated.add(fall.interpolate({ inputRange: [0, 1], outputRange: [0, travel] }), exit.interpolate({ inputRange: [0, 1], outputRange: [0, lastAllow ? 60 : 0] })) },
              { scale: exit.interpolate({ inputRange: [0, 1], outputRange: [1, lastAllow ? 0.6 : 1.25] }) },
            ],
          }}>
            <View style={[{
              flex: 1, borderRadius: radius.lg, padding: space.lg, justifyContent: 'center', gap: 6,
              backgroundColor: colors.surface2, borderWidth: 1.5, borderColor: alpha(colors.cyan, 0.6),
            }, glow(colors.cyan, 0.35)]}>
              <Label color={colors.cyan}>pacote #{String(i + 1).padStart(3, '0')}</Label>
              <Text style={[type.heading, { fontSize: 18, lineHeight: 24 }]} numberOfLines={3}>{packet.text}</Text>
            </View>
          </Animated.View>
        ) : null}

        {/* Núcleo */}
        <Animated.View style={[{
          position: 'absolute', bottom: 0, left: 0, right: 0, height: CORE_H, borderRadius: radius.xl,
          alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: space.sm,
          backgroundColor: alpha(colors.neon, 0.08), borderWidth: 1.5, borderColor: alpha(colors.neon, 0.5),
        }, glow(colors.neon, 0.4)]}>
          <Animated.View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, borderRadius: radius.xl, backgroundColor: colors.danger, opacity: corePulse.interpolate({ inputRange: [0, 1], outputRange: [0, 0.45] }) }} />
          <Icon name="shield-check" size={26} color={colors.neon} />
          <Text style={{ fontFamily: fonts.mono[700], color: colors.neon, letterSpacing: 2 }}>NÚCLEO DA REDE</Text>
        </Animated.View>

        {feedback ? (
          <View pointerEvents="none" style={{ position: 'absolute', top: '30%', left: 0, right: 0, alignItems: 'center' }}>
            <View style={{ maxWidth: 320, padding: space.lg, borderRadius: radius.lg, backgroundColor: colors.bgRaised, borderWidth: 1.5, borderColor: fbColor, gap: 6, alignItems: 'center' }}>
              {feedback.kind === 'ok' ? (
                <Text style={{ fontFamily: fonts.mono[700], fontSize: 28, color: colors.neon }}>{feedback.text}</Text>
              ) : (
                <>
                  <Text style={[type.heading, { color: colors.danger }]}>{feedback.title || 'Decisão errada'}</Text>
                  <Text style={[type.body, { textAlign: 'center' }]}>{feedback.text}</Text>
                </>
              )}
            </View>
          </View>
        ) : null}
      </View>

      <View style={{ flexDirection: 'row', gap: space.md, paddingHorizontal: space.lg, paddingBottom: space.lg }}>
        <PressScale onPress={() => decide(false)} disabled={!!feedback} haptic={false} accessibilityLabel="Bloquear" containerStyle={{ flex: 1 }}
          style={{ height: 72, borderRadius: radius.lg, backgroundColor: alpha(colors.danger, 0.14), borderWidth: 2, borderColor: colors.danger, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: space.sm }}>
          <Icon name="x" size={26} color={colors.danger} strokeWidth={3} />
          <Text style={{ fontFamily: fonts.sans[700], fontSize: 18, color: colors.danger }}>Bloquear</Text>
        </PressScale>
        <PressScale onPress={() => decide(true)} disabled={!!feedback} haptic={false} accessibilityLabel="Permitir" containerStyle={{ flex: 1 }}
          style={{ height: 72, borderRadius: radius.lg, backgroundColor: alpha(colors.neon, 0.14), borderWidth: 2, borderColor: colors.neon, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: space.sm }}>
          <Icon name="check" size={26} color={colors.neon} strokeWidth={3} />
          <Text style={{ fontFamily: fonts.sans[700], fontSize: 18, color: colors.neon }}>Permitir</Text>
        </PressScale>
      </View>
      <Text style={[type.small, { textAlign: 'center', paddingBottom: space.md, color: colors.textFaint }]}>{correct} {correct === 1 ? 'certo' : 'certos'}</Text>
    </Animated.View>
  );
}
