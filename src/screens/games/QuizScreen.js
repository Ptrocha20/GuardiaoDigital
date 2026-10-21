/* ============================================================
   Quiz de um setor: 6 perguntas, 20 segundos cada. Depois de responder
   aparece sempre a explicação — o objetivo é aprender, não só pontuar.
   Responder depressa e certo dá bónus de XP.
   ============================================================ */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, ScrollView, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { buildQuiz, sectorById } from '../../data/content';
import { Button, GameHeader, Glitch, Label, Pill, PressScale } from '../../components/ui';
import Icon from '../../components/Icon';
import { alpha, colors, fonts, radius, space, type } from '../../theme';

const SECONDS = 20;
const LETTERS = ['A', 'B', 'C', 'D'];

function Option({ index, text, state, onPress, color }) {
  const tone = {
    idle: { border: colors.borderStrong, bg: 'transparent', fg: colors.text, badge: 'transparent', badgeBorder: colors.borderStrong, badgeFg: color },
    correct: { border: colors.neon, bg: alpha(colors.neon, 0.08), fg: colors.text, badge: colors.neon, badgeBorder: colors.neon, badgeFg: colors.onNeon },
    wrong: { border: colors.danger, bg: alpha(colors.danger, 0.08), fg: colors.text, badge: colors.danger, badgeBorder: colors.danger, badgeFg: colors.onNeon },
    dim: { border: colors.border, bg: 'transparent', fg: colors.textFaint, badge: 'transparent', badgeBorder: colors.border, badgeFg: colors.textFaint },
  }[state];
  return (
    <PressScale
      onPress={onPress} disabled={state !== 'idle'} haptic={false}
      accessibilityLabel={`Opção ${LETTERS[index]}: ${text}`}
      style={{
        flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, minHeight: 64,
        borderRadius: radius.sm, borderWidth: 1, borderColor: tone.border, backgroundColor: tone.bg,
      }}
    >
      <View style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: tone.badgeBorder, backgroundColor: tone.badge }}>
        {state === 'correct' ? <Icon name="check" size={18} color={tone.badgeFg} strokeWidth={3} />
          : state === 'wrong' ? <Icon name="x" size={18} color={tone.badgeFg} strokeWidth={3} />
          : <Text style={{ fontFamily: fonts.mono[600], fontSize: 14, color: tone.badgeFg }}>{LETTERS[index]}</Text>}
      </View>
      <Text style={[type.body, { flex: 1, color: tone.fg }]}>{text}</Text>
    </PressScale>
  );
}

export default function QuizScreen({ sectorId, doubleXp, onBack, onFinish }) {
  const sector = sectorById(sectorId);
  const questions = useMemo(() => buildQuiz(sectorId), [sectorId]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null); // índice escolhido, ou -1 se o tempo acabou
  const [correct, setCorrect] = useState(0);
  const [speedBonus, setSpeedBonus] = useState(0);
  const timer = useRef(new Animated.Value(1)).current;
  const startedAt = useRef(Date.now());
  const reveal = useRef(new Animated.Value(0)).current;

  const question = questions[index];
  const answered = selected !== null;

  // Cada pergunta: barra de tempo cheia a esvaziar; ao chegar a zero, conta como errada.
  useEffect(() => {
    startedAt.current = Date.now();
    timer.setValue(1);
    reveal.setValue(0);
    const run = Animated.timing(timer, { toValue: 0, duration: SECONDS * 1000, easing: Easing.linear, useNativeDriver: false });
    run.start(({ finished }) => {
      if (finished) {
        setSelected((current) => {
          if (current !== null) return current;
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
          return -1;
        });
      }
    });
    return () => run.stop();
  }, [index, timer, reveal]);

  useEffect(() => {
    if (answered) Animated.spring(reveal, { toValue: 1, useNativeDriver: true, speed: 14, bounciness: 6 }).start();
  }, [answered, reveal]);

  function choose(i) {
    if (answered) return;
    timer.stopAnimation();
    setSelected(i);
    if (i === question.answer) {
      const elapsed = (Date.now() - startedAt.current) / 1000;
      setCorrect((c) => c + 1);
      setSpeedBonus((b) => b + (elapsed < 8 ? 5 : elapsed < 14 ? 2 : 0));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    }
  }

  function next() {
    if (index + 1 < questions.length) {
      setSelected(null);
      setIndex(index + 1);
    } else {
      onFinish({ game: 'quiz', sectorId, correct, total: questions.length, speedBonus, doubleXp });
    }
  }

  const stateFor = (i) => {
    if (!answered) return 'idle';
    if (i === question.answer) return 'correct';
    if (i === selected) return 'wrong';
    return 'dim';
  };
  const gotIt = selected === question.answer;
  const verdictColor = gotIt ? colors.neon : colors.danger;
  // Errado: texto em papel com desvio cromático (a cor sobre cor fica ilegível); a linha e o ícone dão o vermelho.
  const verdictStyle = { fontFamily: fonts.display[800], fontSize: 28, lineHeight: 32, textTransform: 'uppercase', color: gotIt ? colors.neon : colors.text };
  const verdict = gotIt ? 'Ameaça neutralizada!' : selected === -1 ? 'Tempo esgotado' : 'Quase…';

  return (
    <View style={{ flex: 1 }}>
      <GameHeader title={sector.name} onBack={onBack} right={doubleXp ? <Pill icon="zap" color={colors.violet}>x2</Pill> : <Pill icon="check">{correct}</Pill>} />

      <View style={{ paddingHorizontal: space.lg, gap: space.sm }}>
        <View style={{ flexDirection: 'row', gap: 2 }}>
          {questions.map((_, i) => (
            <View key={i} style={{ flex: 1, height: 4, backgroundColor: i < index ? sector.color : i === index ? alpha(sector.color, 0.45) : colors.borderStrong }} />
          ))}
        </View>
        <View style={{ height: 3, backgroundColor: colors.border, overflow: 'hidden' }}>
          <Animated.View style={{
            height: '100%',
            width: timer.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
            backgroundColor: timer.interpolate({ inputRange: [0, 0.25, 0.5, 1], outputRange: [colors.danger, colors.danger, colors.amber, sector.color] }),
          }} />
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.md, paddingBottom: space.xxl }}>
        <Label color={sector.color}>Pergunta {index + 1} de {questions.length}</Label>
        <Text style={[type.heading, { fontSize: 22, lineHeight: 30, marginBottom: space.sm }]}>{question.q}</Text>
        {question.options.map((text, i) => (
          <Option key={`${index}-${i}`} index={i} text={text} state={stateFor(i)} color={sector.color} onPress={() => choose(i)} />
        ))}

        {answered ? (
          <Animated.View style={{ gap: space.lg, marginTop: space.sm, opacity: reveal, transform: [{ translateY: reveal.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }}>
            <View style={{ borderTopWidth: 2, borderTopColor: verdictColor, paddingTop: space.md, gap: space.sm }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
                <Icon name={gotIt ? 'shield-check' : selected === -1 ? 'timer' : 'alert'} size={22} color={verdictColor} />
                {gotIt ? <Text style={verdictStyle}>{verdict}</Text> : <Glitch style={verdictStyle} offset={1}>{verdict}</Glitch>}
              </View>
              <Text style={type.body}>{question.explain}</Text>
            </View>
            <Button color={sector.color} onPress={next} icon={index + 1 < questions.length ? 'chevron' : 'trophy'}>
              {index + 1 < questions.length ? 'Seguinte' : 'Ver resultado'}
            </Button>
          </Animated.View>
        ) : null}
      </ScrollView>
    </View>
  );
}
