/* ============================================================
   Peças base do design system: botões, cartões, etiquetas, barras,
   estrelas e cabeçalhos. Todas leem os tokens de theme.js.
   ============================================================ */

import React, { useRef } from 'react';
import { ActivityIndicator, Animated, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Icon from './Icon';
import { alpha, colors, fonts, glow, radius, space, type } from '../theme';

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

const BUTTON = {
  primary: { bg: colors.neon, fg: colors.onNeon, border: colors.neon },
  secondary: { bg: colors.surface2, fg: colors.text, border: colors.borderStrong },
  ghost: { bg: 'transparent', fg: colors.textMuted, border: 'transparent' },
  danger: { bg: alpha(colors.danger, 0.12), fg: colors.danger, border: alpha(colors.danger, 0.4) },
};

export function Button({ children, onPress, variant = 'primary', icon, loading, disabled, color, style }) {
  const v = BUTTON[variant];
  const bg = color && variant === 'primary' ? color : v.bg;
  return (
    <PressScale
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityLabel={typeof children === 'string' ? children : undefined}
      style={[{
        height: 54, borderRadius: radius.md, backgroundColor: bg, borderWidth: 1,
        borderColor: color && variant === 'primary' ? color : v.border,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm,
        paddingHorizontal: space.xl, opacity: disabled ? 0.45 : 1,
      }, variant === 'primary' && glow(bg, 0.45), style]}
    >
      {loading ? <ActivityIndicator color={v.fg} /> : (
        <>
          {icon ? <Icon name={icon} size={18} color={v.fg} /> : null}
          <Text style={{ fontFamily: fonts.sans[700], fontSize: 16, color: v.fg }}>{children}</Text>
        </>
      )}
    </PressScale>
  );
}

/* containerStyle: posição do cartão no layout (ex.: flex: 1 numa linha); style: o aspeto do próprio cartão. */
export function Card({ children, style, containerStyle, accent, onPress }) {
  const cardStyle = [{
    backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1,
    borderColor: accent ? alpha(accent, 0.35) : colors.border, padding: space.lg,
  }, style];
  return onPress
    ? <PressScale onPress={onPress} style={cardStyle} containerStyle={containerStyle}>{children}</PressScale>
    : <View style={[cardStyle, containerStyle]}>{children}</View>;
}

/** Cartão com gradiente da cor do setor, para os destaques. */
export function GlowCard({ children, color = colors.neon, style, onPress }) {
  const body = (
    <LinearGradient
      colors={[alpha(color, 0.22), alpha(color, 0.04)]}
      start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      style={[{ borderRadius: radius.xl, borderWidth: 1, borderColor: alpha(color, 0.45), padding: space.xl }, style]}
    >{children}</LinearGradient>
  );
  return onPress ? <PressScale onPress={onPress}>{body}</PressScale> : body;
}

export function Label({ children, color, style }) {
  return <Text style={[type.label, color && { color }, style]}>{children}</Text>;
}

export function Pill({ icon, children, color = colors.neon }) {
  return (
    <View style={{
      flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, height: 30,
      borderRadius: radius.pill, backgroundColor: alpha(color, 0.12), borderWidth: 1, borderColor: alpha(color, 0.35),
    }}>
      {icon ? <Icon name={icon} size={14} color={color} /> : null}
      <Text style={{ fontFamily: fonts.mono[700], fontSize: 13, color }}>{children}</Text>
    </View>
  );
}

export function ProgressBar({ value, color = colors.neon, height = 8, track = colors.surface2 }) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <View style={{ height, borderRadius: height, backgroundColor: track, overflow: 'hidden' }}>
      <View style={[{ width: `${pct}%`, height: '100%', borderRadius: height, backgroundColor: color }, glow(color, 0.8)]} />
    </View>
  );
}

export function Stars({ count, size = 16, color = colors.amber }) {
  return (
    <View style={{ flexDirection: 'row', gap: 2 }} accessibilityLabel={`${count} de 3 estrelas`}>
      {[0, 1, 2].map((i) => (
        <Icon key={i} name="star" size={size} color={i < count ? color : colors.borderStrong} fill={i < count ? color : 'none'} />
      ))}
    </View>
  );
}

/** Ícone dentro de um quadrado com a cor do setor. */
export function IconTile({ name, color, size = 44 }) {
  return (
    <View style={{
      width: size, height: size, borderRadius: size * 0.3, alignItems: 'center', justifyContent: 'center',
      backgroundColor: alpha(color, 0.14), borderWidth: 1, borderColor: alpha(color, 0.4),
    }}>
      <Icon name={name} size={size * 0.48} color={color} />
    </View>
  );
}

/** Cabeçalho dos ecrãs de jogo: voltar + título + algo à direita. */
export function GameHeader({ title, onBack, right }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.md }}>
      <PressScale onPress={onBack} accessibilityLabel="Voltar" style={{
        width: 42, height: 42, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center',
        backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
      }}>
        <Icon name="back" size={20} />
      </PressScale>
      <Text style={[type.heading, { flex: 1 }]} numberOfLines={1}>{title}</Text>
      {right}
    </View>
  );
}

export function Field({ label, error, secure, right, ...props }) {
  return (
    <View style={{ gap: 6 }}>
      <Label>{label}</Label>
      <View style={{
        flexDirection: 'row', alignItems: 'center', height: 54, borderRadius: radius.md, paddingHorizontal: space.lg,
        backgroundColor: colors.surface, borderWidth: 1, borderColor: error ? colors.danger : colors.border,
      }}>
        <TextInput
          placeholderTextColor={colors.textFaint}
          secureTextEntry={secure}
          autoCapitalize="none"
          style={[{ flex: 1, color: colors.text, fontFamily: fonts.sans[500], fontSize: 16, height: '100%' }, Platform.OS === 'web' && { outlineStyle: 'none' }]}
          {...props}
        />
        {right}
      </View>
      {error ? <Text style={[type.small, { color: colors.danger }]} accessibilityRole="alert">{error}</Text> : null}
    </View>
  );
}
