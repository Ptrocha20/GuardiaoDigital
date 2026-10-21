/* ============================================================
   Progresso da conta que entrou (XP, estrelas, streak, conquistas).
   Fica sempre no telemóvel, por conta. Com Supabase, é também guardado
   na tabela `progress` (supabase/schema.sql) e junta-se com o da nuvem
   ao entrar, para continuar noutro telemóvel.
   ============================================================ */

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AUTH_MODE } from './auth';
import { sb } from './auth/supabase';
import { applyResult, dayKey, emptyProgress, mergeProgress } from './progression';

const ProgressContext = createContext(null);
const keyFor = (accountId) => `guardiao.progress.v1.${accountId}`;

async function readLocal(accountId) {
  try {
    const raw = await AsyncStorage.getItem(keyFor(accountId));
    return raw ? { ...emptyProgress(), ...JSON.parse(raw) } : emptyProgress();
  } catch (_) {
    return emptyProgress();
  }
}

async function readRemote(accountId) {
  if (AUTH_MODE !== 'supabase') return null;
  const { data, error } = await sb().from('progress').select('data').eq('user_id', accountId).maybeSingle();
  if (error) throw error;
  return data?.data || null;
}

async function writeRemote(accountId, progress) {
  if (AUTH_MODE !== 'supabase') return;
  const { error } = await sb().from('progress').upsert({ user_id: accountId, data: progress, updated_at: progress.updatedAt });
  if (error) throw error;
}

export function ProgressProvider({ accountId, fallback = null, children }) {
  const [progress, setProgress] = useState(null);
  const latest = useRef(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const local = await readLocal(accountId);
      if (alive) { latest.current = local; setProgress(local); }
      // A nuvem chega depois: quem está offline joga na mesma com o local.
      try {
        const merged = mergeProgress(local, await readRemote(accountId));
        if (alive && merged !== local) { latest.current = merged; setProgress(merged); }
      } catch (e) {
        if (__DEV__) console.warn('[progress] sem nuvem:', e?.message);
      }
    })();
    return () => { alive = false; };
  }, [accountId]);

  const save = useCallback((next) => {
    latest.current = next;
    setProgress(next);
    AsyncStorage.setItem(keyFor(accountId), JSON.stringify(next)).catch(() => {});
    writeRemote(accountId, next).catch((e) => { if (__DEV__) console.warn('[progress] não guardou na nuvem:', e?.message); });
  }, [accountId]);

  /** Regista o fim de um jogo e devolve o resumo para o ecrã de resultado. */
  const record = useCallback((result) => {
    const { progress: next, summary } = applyResult(latest.current || emptyProgress(), result);
    save(next);
    return summary;
  }, [save]);

  const reset = useCallback(() => save({ ...emptyProgress(), updatedAt: new Date().toISOString() }), [save]);

  const value = useMemo(() => progress && ({
    progress,
    record,
    reset,
    spinAvailable: progress.lastSpinDay !== dayKey(),
  }), [progress, record, reset]);

  if (!value) return fallback;
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const value = useContext(ProgressContext);
  if (!value) throw new Error('useProgress() fora do ProgressProvider');
  return value;
}
