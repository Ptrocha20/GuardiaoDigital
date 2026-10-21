/* Regras dos formulários de conta. Devolvem a mensagem de erro, ou null. JS puro. */

export function nameError(name) {
  const value = String(name || '').trim();
  if (value.length < 2) return 'Escreve o teu nome (pelo menos 2 letras).';
  if (value.length > 40) return 'O nome pode ter até 40 caracteres.';
  return null;
}

export function emailError(email) {
  const value = String(email || '').trim();
  if (!value) return 'Escreve o teu email.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return 'Este email não parece válido.';
  return null;
}

/* Numa app sobre segurança, a regra tem de dar o exemplo: 8+ caracteres, letras e números. */
export function passwordError(password) {
  const value = String(password || '');
  if (value.length < 8) return 'Usa pelo menos 8 caracteres.';
  if (!/[a-zA-Z]/.test(value) || !/\d/.test(value)) return 'Junta letras e números.';
  return null;
}

/** Força de 0 a 4, para a barra do registo. */
export function passwordStrength(password) {
  const value = String(password || '');
  let score = 0;
  if (value.length >= 8) score++;
  if (value.length >= 14) score++;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++;
  if (/\d/.test(value) && /[^a-zA-Z0-9]/.test(value)) score++;
  return Math.min(score, 4);
}
