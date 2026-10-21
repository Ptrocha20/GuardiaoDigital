/* ============================================================
   Onde fica guardada a sessão do Supabase, para não pedir login a cada
   abertura. No telemóvel vai para o expo-secure-store (Keychain no iOS,
   Keystore no Android). Algumas versões do iOS recusam valores acima de
   ~2 KB, e a sessão (tokens + utilizador) passa disso — por isso o valor
   é partido em pedaços: <chave>.n guarda quantos são, <chave>.0… os pedaços.

   Na web não há SecureStore: fica no localStorage, via AsyncStorage.

   O módulo nativo só é carregado quando é preciso: um development build
   compilado antes de ele existir rebentava logo ao abrir a app. Nesse caso
   a sessão fica no AsyncStorage, com um aviso, até haver um build novo.
   ============================================================ */

import { Platform } from 'react-native';
import { requireOptionalNativeModule } from 'expo';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CHUNK = 1000; // caracteres; mesmo com acentos, fica abaixo dos 2 KB

let native;
function secureStore() {
  if (native === undefined) {
    /* Pergunta primeiro se o módulo nativo existe. Um require que falha fora do
       arranque não chega a um try/catch: o Metro dá-o logo como erro fatal. */
    native = requireOptionalNativeModule('ExpoSecureStore') ? require('expo-secure-store') : null;
    if (!native) console.warn('expo-secure-store não existe neste build: a sessão fica no AsyncStorage. Compila um development build novo (ver README).');
  }
  return native;
}

// O SecureStore só aceita letras, algarismos, ".", "-" e "_" nas chaves.
const safe = (key) => key.replace(/[^\w.-]/g, '_');

async function count(SecureStore, base) {
  const n = Number(await SecureStore.getItemAsync(`${base}.n`));
  return Number.isInteger(n) && n > 0 ? n : 0;
}

const chunkedSecureStore = {
  async getItem(key) {
    const SecureStore = secureStore();
    if (!SecureStore) return AsyncStorage.getItem(key);
    const base = safe(key);
    const n = await count(SecureStore, base);
    if (!n) return null;
    const parts = await Promise.all(Array.from({ length: n }, (_, i) => SecureStore.getItemAsync(`${base}.${i}`)));
    return parts.some((part) => part == null) ? null : parts.join('');
  },
  async setItem(key, value) {
    const SecureStore = secureStore();
    if (!SecureStore) return AsyncStorage.setItem(key, value);
    const base = safe(key);
    const previous = await count(SecureStore, base);
    const parts = [];
    for (let i = 0; i < value.length; i += CHUNK) parts.push(value.slice(i, i + CHUNK));
    if (!parts.length) parts.push('');
    for (let i = 0; i < parts.length; i++) await SecureStore.setItemAsync(`${base}.${i}`, parts[i]);
    await SecureStore.setItemAsync(`${base}.n`, String(parts.length));
    for (let i = parts.length; i < previous; i++) await SecureStore.deleteItemAsync(`${base}.${i}`);
  },
  async removeItem(key) {
    const SecureStore = secureStore();
    if (!SecureStore) return AsyncStorage.removeItem(key);
    const base = safe(key);
    const n = await count(SecureStore, base);
    await SecureStore.deleteItemAsync(`${base}.n`);
    for (let i = 0; i < n; i++) await SecureStore.deleteItemAsync(`${base}.${i}`);
  },
};

export const authStorage = Platform.OS === 'web' ? AsyncStorage : chunkedSecureStore;
