/* ============================================================
   Guardião Digital — design system.
   Tema "cyber": fundo quase preto, superfícies azul-noite e acentos
   néon. Cada setor tem a sua cor, usada no mapa, nos jogos e nas medalhas.
   ============================================================ */

export const colors = {
  bg: '#05070D',
  bgRaised: '#0A0F1C',
  surface: '#0E1526',
  surface2: '#131D33',
  border: '#1E2A44',
  borderStrong: '#2C3B5C',

  text: '#E8F1FF',
  textMuted: '#8C9DBB',
  textFaint: '#5A6A88',

  neon: '#39FF88',     // ação principal, sucesso
  cyan: '#22D3EE',
  violet: '#9B7BFF',
  amber: '#FFC857',
  danger: '#FF4D7A',

  onNeon: '#03140A',   // texto em cima do néon
};

/** Cor com transparência: alpha('#39FF88', 0.2). */
export function alpha(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

export const fonts = {
  sans: {
    400: 'SpaceGrotesk_400Regular',
    500: 'SpaceGrotesk_500Medium',
    600: 'SpaceGrotesk_600SemiBold',
    700: 'SpaceGrotesk_700Bold',
  },
  mono: {
    400: 'JetBrainsMono_400Regular',
    500: 'JetBrainsMono_500Medium',
    700: 'JetBrainsMono_700Bold',
  },
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 8, md: 12, lg: 18, xl: 24, pill: 999 };

export const type = {
  display: { fontFamily: fonts.sans[700], fontSize: 32, lineHeight: 38, color: colors.text, letterSpacing: -0.5 },
  title: { fontFamily: fonts.sans[700], fontSize: 22, lineHeight: 28, color: colors.text },
  heading: { fontFamily: fonts.sans[600], fontSize: 17, lineHeight: 22, color: colors.text },
  body: { fontFamily: fonts.sans[400], fontSize: 15, lineHeight: 22, color: colors.text },
  bodyMuted: { fontFamily: fonts.sans[400], fontSize: 15, lineHeight: 22, color: colors.textMuted },
  small: { fontFamily: fonts.sans[500], fontSize: 13, lineHeight: 18, color: colors.textMuted },
  label: { fontFamily: fonts.mono[500], fontSize: 11, lineHeight: 14, letterSpacing: 1.5, color: colors.textMuted, textTransform: 'uppercase' },
  number: { fontFamily: fonts.mono[700], fontSize: 20, color: colors.text },
};

/** Brilho néon (iOS usa sombra colorida; Android não pinta sombras coloridas, fica sem). */
export function glow(color, intensity = 0.6) {
  return {
    shadowColor: color,
    shadowOpacity: intensity,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 0 },
  };
}
