/* Erros das contas, com a mensagem pronta para o ecrã. O `code` deixa o
   ecrã reagir (ex.: 'email_not_confirmed' abre o passo do código). Os
   códigos são os do Supabase Auth; o modo local usa os mesmos. JS puro. */

export class AuthFailure extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'AuthFailure';
    this.code = code;
  }
}

const MESSAGES = {
  invalid_credentials: 'Email ou palavra-passe errados.',
  email_not_confirmed: 'Ainda falta confirmar o email. Escreve o código que te enviámos.',
  user_already_exists: 'Já existe uma conta com este email. Entra ou recupera a palavra-passe.',
  email_exists: 'Já existe uma conta com este email. Entra ou recupera a palavra-passe.',
  weak_password: 'Essa palavra-passe é fraca. Usa pelo menos 8 caracteres, com letras e números.',
  otp_expired: 'O código não está certo ou já expirou. Pede um novo.',
  over_email_send_rate_limit: 'Já enviámos vários emails. Espera um minuto e tenta de novo.',
  over_request_rate_limit: 'Demasiadas tentativas seguidas. Espera um pouco e tenta de novo.',
  email_address_invalid: 'Este email não parece válido.',
  signup_disabled: 'A criação de contas está desligada neste momento.',
  same_password: 'A nova palavra-passe tem de ser diferente da anterior.',
  session_not_found: 'A sessão terminou. Entra outra vez.',
  refresh_token_not_found: 'A sessão terminou. Entra outra vez.',
  network: 'Sem ligação à internet. Confirma a rede e tenta de novo.',
};

export function failure(code, message = MESSAGES[code]) {
  return new AuthFailure(code, message || 'Algo correu mal. Tenta de novo.');
}

/** Converte um erro do Supabase (ou da rede) num AuthFailure com texto em português. */
export function friendly(error) {
  if (error instanceof AuthFailure) return error;
  // Em desenvolvimento, o erro original fica nos registos do Metro; o ecrã só mostra o texto curto.
  if (typeof __DEV__ !== 'undefined' && __DEV__) console.warn('[auth]', error?.name, error?.status ?? '', error?.code ?? '', error?.message);
  // AuthRetryableFetchError também vem com respostas 5xx do Supabase; só sem status é que não houve resposta.
  const offline = (error?.name === 'AuthRetryableFetchError' && !error?.status) || /network request failed|failed to fetch/i.test(error?.message || '');
  const code = offline ? 'network' : error?.code || 'unknown';
  return failure(code, MESSAGES[code] || error?.message);
}
