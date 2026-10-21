/* ============================================================
   Peças base do design system: botões, blocos, filas, etiquetas,
   barras, estrelas e cabeçalhos. Todas leem os tokens de theme.js.
   ============================================================ */

import React, { useRef, useState } from 'react';
import { ActivityIndicator, Animated, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Icon from './Icon';
import { alpha, colors, fonts, radius, space, type } from '../theme';

export const tap = () => Haptics.selectionAsync().catch(() => {});

/** Pressable que encolhe ao toque: dá resposta física a todos os botões e cartões. */
export function PressScale({ onPress, disabled, style, containerStyle, children, haptic = true, accessibilityLabel, accessibilityRole = 'button' }) {
  const scale = useRef(new Animated.Value(1)).current;
  const to = (value) => Animated.spring(scale, { toValue: value, useNativeDriver: true, speed: 40, bounciness: 6 }).start();
  return (
    <Pressable
      style={containerStyle}
      onPress={() => { if (haptic) tap(); onPress?.(); }}
      onPressIn={() => to(0.97)}
      onPressOut={() => to(1)}
      disabled={disabled}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled }}
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

/** Texto com desvio cromático: cópias magenta e ciano desviadas por baixo, como um sinal com interferência.
    O desvio deve rondar 3–5 % do tamanho da letra; acima disso as franjas comem as hastes. */
export function Glitch({ children, style, offset = 2 }) {
  const copy = (color, dx) => (
    <Text style={[style, { position: 'absolute', top: 0, left: dx, right: -dx, color }]}>{children}</Text>
  );
  return (
    <View>
      <View style={StyleSheet.absoluteFill} pointerEvents="none" aria-hidden>
        {copy(alpha(colors.danger, 0.85), -offset)}
        {copy(alpha(colors.cyan, 0.85), offset)}
      </View>
      <Text style={style}>{children}</Text>
    </View>
  );
}

const BUTTON = {
  primary: { bg: colors.text, fg: colors.onNeon, border: colors.text },
  secondary: { bg: 'transparent', fg: colors.text, border: colors.borderStrong },
  ghost: { bg: 'transparent', fg: colors.textMuted, border: 'transparent' },
  danger: { bg: 'transparent', fg: colors.danger, border: alpha(colors.danger, 0.5) },
};

/* Rótulo à esquerda, ícone à direita. Com `color`, o principal toma a cor do setor; o ghost é uma ligação de texto. */
export function Button({ children, onPress, variant = 'primary', icon, loading, disabled, color, style }) {
  const v = BUTTON[variant];
  const tinted = color && variant === 'primary';
  const ghost = variant === 'ghost';
  return (
    <PressScale
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityLabel={typeof children === 'string' ? children : undefined}
      style={[{
        height: ghost ? 44 : 56, borderRadius: radius.sm, borderWidth: 1,
        backgroundColor: tinted ? color : v.bg, borderColor: tinted ? color : v.border,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md,
        paddingHorizontal: ghost ? 0 : space.lg, opacity: disabled ? 0.4 : 1,
      }, style]}
    >
      {loading ? <ActivityIndicator color={v.fg} /> : (
        <>
          <Text
            numberOfLines={1}
            style={[{ flexShrink: 1, color: v.fg }, ghost
              ? { fontFamily: fonts.sans[500], fontSize: 15, textDecorationLine: 'underline' }
              : { fontFamily: fonts.display[800], fontSize: 20, letterSpacing: 0.4, textTransform: 'uppercase' }]}
          >{children}</Text>
          {icon ? <Icon name={icon} size={20} color={v.fg} /> : null}
        </>
      )}
    </PressScale>
  );
}

/* containerStyle: posição do cartão no layout (ex.: flex: 1 numa linha); style: o aspeto do próprio cartão. */
export function Card({ children, style, containerStyle, accent, onPress }) {
  const cardStyle = [{
    backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1,
    borderColor: accent ? alpha(accent, 0.5) : colors.borderStrong, padding: space.lg,
  }, style];
  return onPress
    ? <PressScale onPress={onPress} style={cardStyle} containerStyle={containerStyle}>{children}</PressScale>
    : <View style={[cardStyle, containerStyle]}>{children}</View>;
}

/** Bloco sólido na cor do setor, para o destaque de cada ecrã. O texto por cima usa colors.onNeon. */
export function Block({ children, color, style, onPress, accessibilityLabel }) {
  const blockStyle = [{ backgroundColor: color, borderRadius: radius.sm, padding: space.lg }, style];
  return onPress
    ? <PressScale onPress={onPress} style={blockStyle} accessibilityLabel={accessibilityLabel}>{children}</PressScale>
    : <View style={blockStyle}>{children}</View>;
}

/** Lista de filas separadas por linhas finas. */
export function Rows({ children }) {
  return <View style={{ borderTopWidth: 1, borderTopColor: colors.border }}>{children}</View>;
}

export function Row({ icon, color = colors.text, title, subtitle, right, onPress }) {
  return (
    <Pressable
      onPress={() => { tap(); onPress?.(); }}
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      style={({ pressed }) => ({
        flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md + 2, paddingHorizontal: space.xs,
        borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: pressed ? colors.surface : 'transparent',
      })}
    >
      {icon ? <Icon name={icon} size={22} color={color} /> : null}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ fontFamily: fonts.display[800], fontSize: 24, lineHeight: 28, textTransform: 'uppercase', color: colors.text }}>{title}</Text>
        {subtitle ? <Text style={type.small}>{subtitle}</Text> : null}
      </View>
      {right}
      <Icon name="chevron" size={20} color={colors.textMuted} />
    </Pressable>
  );
}

export function Label({ children, color, style }) {
  return <Text style={[type.label, color && { color }, style]}>{children}</Text>;
}

/** Número grande com a etiqueta por baixo (estatísticas). */
export function Readout({ value, label, color = colors.text, style }) {
  return (
    <View style={[{ gap: 2 }, style]}>
      <Text style={[type.number, { color }]} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
      <Label>{label}</Label>
    </View>
  );
}

export function Pill({ icon, children, color = colors.neon }) {
  return (
    <View style={{
      flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8, height: 28,
      borderRadius: radius.sm, borderWidth: 1, borderColor: alpha(color, 0.5),
    }}>
      {icon ? <Icon name={icon} size={13} color={color} /> : null}
      <Text style={{ fontFamily: fonts.mono[600], fontSize: 13, color }}>{children}</Text>
    </View>
  );
}

/** Barra de progresso. Com `segments`, parte-se em blocos iguais. */
export function ProgressBar({ value, color = colors.text, height = 6, track = colors.borderStrong, segments }) {
  const v = Math.max(0, Math.min(1, value));
  if (segments) {
    const lit = Math.round(v * segments);
    return (
      <View style={{ flexDirection: 'row', gap: 2, height }}>
        {Array.from({ length: segments }, (_, i) => (
          <View key={i} style={{ flex: 1, backgroundColor: i < lit ? color : track }} />
        ))}
      </View>
    );
  }
  return (
    <View style={{ height, backgroundColor: track }}>
      <View style={{ width: `${v * 100}%`, height: '100%', backgroundColor: color }} />
    </View>
  );
}

export function Stars({ count, size = 16, color = colors.amber, empty = colors.borderStrong }) {
  return (
    <View style={{ flexDirection: 'row', gap: 2 }} accessibilityLabel={`${count} de 3 estrelas`}>
      {[0, 1, 2].map((i) => (
        <Icon key={i} name="star" size={size} color={i < count ? color : empty} fill={i < count ? color : 'none'} />
      ))}
    </View>
  );
}

/** Ícone num quadrado com contorno na cor do setor. */
export function IconTile({ name, color, size = 44 }) {
  return (
    <View style={{
      width: size, height: size, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center',
      borderWidth: 1, borderColor: alpha(color, 0.5),
    }}>
      <Icon name={name} size={size * 0.46} color={color} />
    </View>
  );
}

/** Cabeçalho dos ecrãs de jogo: voltar + título + algo à direita. */
export function GameHeader({ title, onBack, right }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md }}>
      <PressScale onPress={onBack} accessibilityLabel="Voltar" style={{
        width: 40, height: 40, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center',
        borderWidth: 1, borderColor: colors.borderStrong,
      }}>
        <Icon name="back" size={20} />
      </PressScale>
      <Text style={[type.label, { flex: 1, fontSize: 12, color: colors.text }]} numberOfLines={1}>{title}</Text>
      {right}
    </View>
  );
}

export function Field({ label, error, secure, right, onFocus, onBlur, ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Label>{label}</Label>
      <View style={{
        flexDirection: 'row', alignItems: 'center', height: 54, borderRadius: radius.sm, paddingHorizontal: space.lg,
        backgroundColor: colors.bgRaised, borderWidth: 1,
        borderColor: error ? colors.danger : focused ? colors.text : colors.borderStrong,
      }}>
        <TextInput
          placeholderTextColor={colors.textFaint}
          selectionColor={colors.text}
          secureTextEntry={secure}
          autoCapitalize="none"
          onFocus={(e) => { setFocused(true); onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); onBlur?.(e); }}
          style={[{ flex: 1, color: colors.text, fontFamily: fonts.sans[500], fontSize: 16, height: '100%' }, Platform.OS === 'web' && { outlineStyle: 'none' }]}
          {...props}
        />
        {right}
      </View>
      {error ? <Text style={[type.small, { color: colors.danger }]} accessibilityRole="alert">{error}</Text> : null}
    </View>
  );
}
