/* ============================================================
   Contas e sessão. Os ecrãs usam useAuth() (AuthContext.js);
   só esta pasta sabe de onde vêm as contas:
     • Com EXPO_PUBLIC_SUPABASE_URL e a chave pública -> Supabase Auth.
     • Sem elas -> contas locais (localAuth.js), para desenvolver sem
       projeto Supabase. O código dos emails é sempre 123456.
   ============================================================ */

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as supabase from './supabase';
import { createLocalAuth, DEV_CODE } from './localAuth';

export const AUTH_MODE = supabase.isConfigured ? 'supabase' : 'local';
export { DEV_CODE };

const impl = AUTH_MODE === 'supabase' ? supabase : createLocalAuth(AsyncStorage);

// A conta de demonstração só existe no modo local e em desenvolvimento.
export const demoAvailable = AUTH_MODE === 'local' && __DEV__;

export const getSession = () => impl.getSession();
export const onSessionChange = (listener) => impl.onSessionChange(listener);
export const signUp = (params) => impl.signUp(params);
export const verifyEmailCode = (params) => impl.verifyEmailCode(params);
export const resendEmailCode = (email) => impl.resendEmailCode(email);
export const signIn = (params) => impl.signIn(params);
export const signInDemo = () => impl.signInDemo();
export const sendPasswordReset = (email) => impl.sendPasswordReset(email);
export const verifyResetCode = (params) => impl.verifyResetCode(params);
export const updatePassword = (password) => impl.updatePassword(password);
export const updateName = (name) => impl.updateName(name);
export const signOut = () => impl.signOut();
