/* ============================================================
   Contas locais — SÓ para desenvolvimento, quando a app arranca sem
   EXPO_PUBLIC_SUPABASE_URL. Fazem o mesmo papel que o Supabase Auth,
   com os mesmos ecrãs:
     • as contas ficam neste telemóvel (não servem noutro);
     • o código dos "emails" é sempre 123456 (não se envia nada).
   JS puro, com o armazenamento injetado, para os testes correrem em Node.
   ============================================================ */

import { failure } from './errors.js';
import { emailError, passwordError } from '../validation.js';

export const DEV_CODE = '123456';
export const DEMO_ACCOUNT = { id: 'dev-demo', email: 'demo@guardiao.app', metadata: { name: 'Agente Demo' } };

const ACCOUNTS_KEY = 'guardiao.localAuth.accounts.v1';
const SESSION_KEY = 'guardiao.localAuth.session.v1';

// Não é segurança — só evita guardar a palavra-passe em claro no modo de desenvolvimento.
function devHash(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16);
}

const normalizeEmail = (email) => String(email || '').trim().toLowerCase();
const newId = () => `local-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export function createLocalAuth(storage, { makeId = newId } = {}) {
  const listeners = new Set();
  let session; // undefined até ser lida do armazenamento

  const readAccounts = async () => {
    try { return JSON.parse(await storage.getItem(ACCOUNTS_KEY)) || {}; } catch (_) { return {}; }
  };
  const writeAccounts = (accounts) => storage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  const sessionFor = (account) => ({
    user: { id: account.id, email: account.email, metadata: account.metadata || {} },
  });

  async function setSession(next) {
    if (next) await storage.setItem(SESSION_KEY, JSON.stringify(next));
    else await storage.removeItem(SESSION_KEY);
    session = next;
    listeners.forEach((listener) => listener(next));
  }

  async function getSession() {
    if (session === undefined) {
      try { session = JSON.parse(await storage.getItem(SESSION_KEY)) || null; } catch (_) { session = null; }
    }
    return session;
  }

  async function accountWithCode(email, code) {
    const accounts = await readAccounts();
    const account = accounts[normalizeEmail(email)];
    if (!account || String(code || '').trim() !== DEV_CODE) throw failure('otp_expired');
    return { accounts, account };
  }

  return {
    getSession,
    onSessionChange(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    async signUp({ email, password, metadata = {} }) {
      const invalid = emailError(email) || passwordError(password);
      if (invalid) throw failure('validation_failed', invalid);
      const accounts = await readAccounts();
      const key = normalizeEmail(email);
      if (accounts[key]?.confirmed) throw failure('user_already_exists');
      accounts[key] = {
        id: accounts[key]?.id || makeId(), email: key, passwordHash: devHash(`${key}:${password}`),
        confirmed: false, metadata, createdAt: new Date().toISOString(),
      };
      await writeAccounts(accounts);
      return { needsConfirmation: true };
    },

    async verifyEmailCode({ email, code }) {
      const { accounts, account } = await accountWithCode(email, code);
      account.confirmed = true;
      await writeAccounts(accounts);
      await setSession(sessionFor(account));
    },

    async resendEmailCode() {},

    async signIn({ email, password }) {
      const key = normalizeEmail(email);
      const account = (await readAccounts())[key];
      if (!account || account.passwordHash !== devHash(`${key}:${password}`)) throw failure('invalid_credentials');
      if (!account.confirmed) throw failure('email_not_confirmed');
      await setSession(sessionFor(account));
    },

    /** Atalho de desenvolvimento: entra direto numa conta de demonstração. */
    async signInDemo() {
      await setSession(sessionFor(DEMO_ACCOUNT));
    },

    async sendPasswordReset() {},

    async verifyResetCode({ email, code }) {
      const { account } = await accountWithCode(email, code);
      await setSession(sessionFor(account));
    },

    async updatePassword(password) {
      const current = await getSession();
      const invalid = passwordError(password);
      if (invalid) throw failure('weak_password', invalid);
      const accounts = await readAccounts();
      const account = current && accounts[normalizeEmail(current.user.email)];
      if (!account) throw failure('session_not_found');
      account.passwordHash = devHash(`${account.email}:${password}`);
      account.confirmed = true;
      await writeAccounts(accounts);
    },

    async updateName(name) {
      const current = await getSession();
      if (!current) throw failure('session_not_found');
      const accounts = await readAccounts();
      const account = accounts[normalizeEmail(current.user.email)];
      if (account) {
        account.metadata = { ...account.metadata, name };
        await writeAccounts(accounts);
      }
      await setSession({ user: { ...current.user, metadata: { ...current.user.metadata, name } } });
    },

    async signOut() {
      await setSession(null);
    },
  };
}
