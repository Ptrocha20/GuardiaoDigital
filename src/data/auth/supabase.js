/* ============================================================
   Contas no Supabase Auth. Só é usado com EXPO_PUBLIC_SUPABASE_URL e a
   chave pública (EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY) — ver README.

   Os emails de confirmação e de recuperação levam um código de 6 dígitos
   ({{ .Token }} nos modelos do Supabase), que se escreve na app. Assim não
   são precisos deep links.
   ============================================================ */

import { AppState, Platform } from 'react-native';
import { createClient } from '@supabase/supabase-js';
import { authStorage } from './secureStorage';
import { failure, friendly } from './errors';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const SUPABASE_KEY = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

export const isConfigured = !!(SUPABASE_URL && SUPABASE_KEY);

let client = null;

/** O cliente Supabase, também usado para guardar o progresso (ProgressContext). */
export function sb() {
  if (client) return client;
  client = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: {
      storage: authStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  });
  // No telemóvel o cliente não sabe se a app está à vista: renova o token só com ela ativa.
  if (Platform.OS !== 'web') {
    if (AppState.currentState === 'active') client.auth.startAutoRefresh();
    AppState.addEventListener('change', (state) => {
      if (state === 'active') client.auth.startAutoRefresh();
      else client.auth.stopAutoRefresh();
    });
  }
  return client;
}

async function run(promise) {
  let result;
  try {
    result = await promise;
  } catch (error) {
    throw friendly(error);
  }
  if (result.error) throw friendly(result.error);
  return result.data;
}

const normalize = (session) => session ? {
  user: { id: session.user.id, email: session.user.email || null, metadata: session.user.user_metadata || {} },
} : null;

export async function getSession() {
  return normalize((await run(sb().auth.getSession())).session);
}

export function onSessionChange(listener) {
  const { data } = sb().auth.onAuthStateChange((_event, session) => listener(normalize(session)));
  return () => data.subscription.unsubscribe();
}

export async function signUp({ email, password, metadata = {} }) {
  const data = await run(sb().auth.signUp({ email: email.trim(), password, options: { data: metadata } }));
  /* Com a confirmação por email ligada, um email já registado devolve um
     utilizador sem identidades (para não revelar que a conta existe). */
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) throw failure('user_already_exists');
  return { needsConfirmation: !data.session };
}

export async function verifyEmailCode({ email, code }) {
  await run(sb().auth.verifyOtp({ email: email.trim(), token: String(code).trim(), type: 'email' }));
}

export async function resendEmailCode(email) {
  await run(sb().auth.resend({ type: 'signup', email: email.trim() }));
}

export async function signIn({ email, password }) {
  await run(sb().auth.signInWithPassword({ email: email.trim(), password }));
}

export async function sendPasswordReset(email) {
  await run(sb().auth.resetPasswordForEmail(email.trim()));
}

/** Abre uma sessão de recuperação; a seguir, updatePassword() grava a nova palavra-passe. */
export async function verifyResetCode({ email, code }) {
  await run(sb().auth.verifyOtp({ email: email.trim(), token: String(code).trim(), type: 'recovery' }));
}

export async function updatePassword(password) {
  await run(sb().auth.updateUser({ password }));
}

export async function updateName(name) {
  await run(sb().auth.updateUser({ data: { name } }));
}

export async function signInDemo() {
  throw failure('unknown', 'A conta de demonstração só existe sem Supabase.');
}

// Só neste telemóvel: as sessões noutros telemóveis continuam abertas.
export async function signOut() {
  await run(sb().auth.signOut({ scope: 'local' }));
}
