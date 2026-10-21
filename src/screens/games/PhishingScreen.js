/* ============================================================
   Caça ao Phishing: 8 mensagens (email ou SMS), cada uma legítima ou
   burla. Depois de decidir, aparecem os sinais que a denunciavam —
   é aí que se aprende a reconhecer o padrão.
   ============================================================ */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, ScrollView, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { MESSAGES, shuffle } from '../../data/content';
import { Button, GameHeader, Glitch, Label, Pill, PressScale } from '../../components/ui';
import Icon from '../../components/Icon';
import { alpha, colors, fonts, radius, space, type } from '../../theme';

const ROUND = 8;

const decisionLabel = { fontFamily: fonts.display[800], fontSize: 24, letterSpacing: 0.4, textTransform: 'uppercase' };

function MessageCard({ message }) {
  const sms = message.kind === 'sms';
  return (
    <View style={{ borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderStrong, overflow: 'hidden' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.lg, paddingVertical: space.sm + 2, borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <Icon name={sms ? 'sms' : 'mail'} size={16} color={colors.cyan} />
        <Label color={colors.cyan}>{sms ? 'Mensagem' : 'Email'}</Label>
      </View>
      <View style={{ padding: space.lg, gap: space.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <View style={{ width: 40, height: 40, borderRadius: radius.sm, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontFamily: fonts.display[800], color: colors.textMuted, fontSize: 22, lineHeight: 26 }}>{message.from.replace(/[^A-Za-zÀ-ú+]/g, '').charAt(0) || '?'}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={type.heading} numberOfLines={1}>{message.from.split(' <')[0]}</Text>
            {message.from.includes('<') ? (
              <Text style={{ fontFamily: fonts.mono[400], fontSize: 12, color: colors.textMuted }} numberOfLines={1}>{message.from.match(/<(.*)>/)?.[1]}</Text>
            ) : null}
          </View>
        </View>
        {message.subject ? <Text style={[type.heading, { fontSize: 16 }]}>{message.subject}</Text> : null}
        {sms ? (
          <View style={{ alignSelf: 'flex-start', maxWidth: '92%', padding: space.md, borderRadius: radius.xl, borderTopLeftRadius: 0, backgroundColor: colors.surface2 }}>
            <Text style={type.body}>{message.body}</Text>
          </View>
        ) : (
          <Text style={type.body}>{message.body}</Text>
        )}
      </View>
    </View>
  );
}

export default function PhishingScreen({ onBack, onFinish }) {
  const round = useMemo(() => shuffle(MESSAGES).slice(0, ROUND), []);
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState(null); // true = disse phishing
  const [correct, setCorrect] = useState(0);
  const slide = useRef(new Animated.Value(0)).current;
  const reveal = useRef(new Animated.Value(0)).current;

  const message = round[index];
  const answered = choice !== null;
  const right = answered && choice === message.phishing;

  useEffect(() => {
    slide.setValue(1);
    reveal.setValue(0);
    Animated.spring(slide, { toValue: 0, useNativeDriver: true, speed: 14, bounciness: 5 }).start();
  }, [index, slide, reveal]);

  function decide(saysPhishing) {
    if (answered) return;
    setChoice(saysPhishing);
    const ok = saysPhishing === message.phishing;
    if (ok) setCorrect((c) => c + 1);
    Haptics.notificationAsync(ok ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {});
    Animated.spring(reveal, { toValue: 1, useNativeDriver: true, speed: 14, bounciness: 6 }).start();
  }

  function next() {
    if (index + 1 < round.length) {
      setChoice(null);
      setIndex(index + 1);
    } else {
      onFinish({ game: 'phishing', correct, total: round.length });
    }
  }

  const verdictColor = message.phishing ? colors.danger : colors.neon;
  const resultColor = right ? colors.neon : colors.danger;
  const resultStyle = { fontFamily: fonts.display[800], fontSize: 26, lineHeight: 30, textTransform: 'uppercase', color: right ? colors.neon : colors.text };
  const resultText = `${right ? 'Bem visto!' : message.phishing ? 'Caíste na burla!' : 'Falso alarme!'} Era ${message.phishing ? 'phishing' : 'legítima'}.`;

  return (
    <View style={{ flex: 1 }}>
      <GameHeader title="Caça ao Phishing" onBack={onBack} right={<Pill icon="target" color={colors.cyan}>{index + 1}/{round.length}</Pill>} />
      <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg, paddingBottom: space.xxl }}>
        <Text style={type.bodyMuted}>Chegou esta mensagem. É legítima ou é uma burla?</Text>

        <Animated.View style={{ opacity: slide.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }), transform: [{ translateX: slide.interpolate({ inputRange: [0, 1], outputRange: [0, 60] }) }] }}>
          <MessageCard message={message} />
        </Animated.View>

        {!answered ? (
          <View style={{ flexDirection: 'row', gap: space.md }}>
            <PressScale onPress={() => decide(false)} haptic={false} accessibilityLabel="Legítima" containerStyle={{ flex: 1 }}
              style={{ height: 64, borderRadius: radius.sm, borderWidth: 1.5, borderColor: colors.neon, backgroundColor: alpha(colors.neon, 0.08), alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: space.sm }}>
              <Icon name="shield-check" color={colors.neon} />
              <Text style={[decisionLabel, { color: colors.neon }]}>Legítima</Text>
            </PressScale>
            <PressScale onPress={() => decide(true)} haptic={false} accessibilityLabel="Phishing" containerStyle={{ flex: 1 }}
              style={{ height: 64, borderRadius: radius.sm, borderWidth: 1.5, borderColor: colors.danger, backgroundColor: alpha(colors.danger, 0.08), alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: space.sm }}>
              <Icon name="fish" color={colors.danger} />
              <Text style={[decisionLabel, { color: colors.danger }]}>Phishing</Text>
            </PressScale>
          </View>
        ) : (
          <Animated.View style={{ gap: space.lg, opacity: reveal, transform: [{ translateY: reveal.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }}>
            <View style={{ borderTopWidth: 2, borderTopColor: resultColor, paddingTop: space.md, gap: space.md }}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space.sm }}>
                <Icon name={right ? 'check' : 'x'} size={24} color={resultColor} strokeWidth={3} />
                <View style={{ flex: 1 }}>
                  {right ? <Text style={resultStyle}>{resultText}</Text> : <Glitch style={resultStyle} offset={1}>{resultText}</Glitch>}
                </View>
              </View>
              {message.flags.map((flag) => (
                <View key={flag} style={{ flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' }}>
                  <Icon name={message.phishing ? 'alert' : 'check'} size={16} color={verdictColor} />
                  <Text style={[type.body, { flex: 1 }]}>{flag}</Text>
                </View>
              ))}
            </View>
            <Button color={colors.cyan} onPress={next} icon={index + 1 < round.length ? 'chevron' : 'trophy'}>
              {index + 1 < round.length ? 'Próxima mensagem' : 'Ver resultado'}
            </Button>
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}
