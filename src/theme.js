/* ============================================================
   Guardião Digital — design system.
   Tema "interferência": tinta violeta-escura e papel; a cor só aparece
   quando diz alguma coisa (o setor em que estás, certo ou errado). Cada
   setor tem a sua cor, usada no mapa, nos jogos e nas medalhas.
   ============================================================ */

export const colors = {
  // Neutros com viés violeta (~250°), entre os dois canais do desvio cromático.
  bg: '#0A0A10',
  bgRaised: '#101018',
  surface: '#15151F',
  surface2: '#1C1C28',
  border: '#282736',
  borderStrong: '#3B3A4E',

  text: '#ECEAF4',     // papel: texto e botão principal
  textMuted: '#9C99AE',
  textFaint: '#7C798F',

  neon: '#4BF0A6',     // certo, XP, setor Backup
  cyan: '#3FE0FF',     // setor Phishing; canal B do desvio
  violet: '#A08BFF',
  amber: '#FFC23D',
  danger: '#FF3369',   // errado, setor Malware; canal A do desvio

  onNeon: '#0A0A10',   // texto em cima de uma cor de sinal ou do papel
};

/** Cor com transparência: alpha('#4BF0A6', 0.2). */
export function alpha(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

export const fonts = {
  display: {
    700: 'BigShoulders_700Bold',
    800: 'BigShoulders_800ExtraBold',
    900: 'BigShoulders_900Black',
  },
  sans: {
    400: 'IBMPlexSans_400Regular',
    500: 'IBMPlexSans_500Medium',
    600: 'IBMPlexSans_600SemiBold',
  },
  mono: {
    400: 'IBMPlexMono_400Regular',
    500: 'IBMPlexMono_500Medium',
    600: 'IBMPlexMono_600SemiBold',
  },
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 2, md: 3, lg: 4, xl: 6, pill: 999 };

/* Os títulos em Big Shoulders levam entrelinha ~1.1: o til de Ã/Õ em maiúsculas
   fica cortado no Android se a linha for mais baixa do que a letra. */
export const type = {
  display: { fontFamily: fonts.display[900], fontSize: 60, lineHeight: 66, color: colors.text, textTransform: 'uppercase' },
  title: { fontFamily: fonts.display[800], fontSize: 34, lineHeight: 38, color: colors.text, textTransform: 'uppercase' },
  heading: { fontFamily: fonts.sans[600], fontSize: 17, lineHeight: 23, color: colors.text },
  body: { fontFamily: fonts.sans[400], fontSize: 16, lineHeight: 24, color: colors.text },
  bodyMuted: { fontFamily: fonts.sans[400], fontSize: 16, lineHeight: 24, color: colors.textMuted },
  small: { fontFamily: fonts.sans[400], fontSize: 13, lineHeight: 18, color: colors.textMuted },
  label: { fontFamily: fonts.mono[500], fontSize: 11, lineHeight: 14, letterSpacing: 1.4, color: colors.textMuted, textTransform: 'uppercase' },
  number: { fontFamily: fonts.display[800], fontSize: 40, lineHeight: 44, color: colors.text },
};
