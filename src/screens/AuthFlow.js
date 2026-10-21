/* ============================================================
   Entrar e criar conta. Ecrãs: boas-vindas, entrar, registo (nome,
   email, palavra-passe e código de 6 dígitos) e recuperar a palavra-passe.
   A origem das contas (Supabase ou local) está em data/auth.
   ============================================================ */

import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import * as auth from '../data/auth';
import { emailError, nameError, passwordError, passwordStrength } from '../data/validation';
import { Button, Field, GameHeader, Label, PressScale } from '../components/ui';
import Icon from '../components/Icon';
import Logo from '../components/Logo';
import { alpha, colors, fonts, radius, space, type } from '../theme';

function Shell({ title, onBack, children }) {
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {onBack ? <GameHeader title={title} onBack={onBack} /> : null}
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: space.xl, gap: space.lg }} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function FormError({ message }) {
  if (!message) return null;
  return (
    <View accessibilityRole="alert" style={{
      flexDirection: 'row', gap: space.sm, alignItems: 'center', padding: space.md, borderRadius: radius.md,
      backgroundColor: alpha(colors.danger, 0.1), borderWidth: 1, borderColor: alpha(colors.danger, 0.35),
    }}>
      <Icon name="alert" size={18} color={colors.danger} />
      <Text style={[type.small, { color: colors.danger, flex: 1 }]}>{message}</Text>
    </View>
  );
}

function PasswordField({ value, onChangeText, error, label = 'Palavra-passe', ...props }) {
  const [visible, setVisible] = useState(false);
  return (
    <Field
      label={label} value={value} onChangeText={onChangeText} error={error} secure={!visible}
      placeholder="••••••••" autoComplete="password"
      right={(
        <PressScale onPress={() => setVisible((v) => !v)} accessibilityLabel={visible ? 'Esconder palavra-passe' : 'Mostrar palavra-passe'}>
          <Icon name={visible ? 'eye-off' : 'eye'} size={20} color={colors.textMuted} />
        </PressScale>
      )}
      {...props}
    />
  );
}

const STRENGTH = [
  { label: 'Muito fraca', color: colors.danger },
  { label: 'Fraca', color: colors.danger },
  { label: 'Razoável', color: colors.amber },
  { label: 'Forte', color: colors.neon },
  { label: 'Muito forte', color: colors.neon },
];

/* A própria barra de força é uma mini-lição: o registo já ensina segurança. */
function StrengthMeter({ password }) {
  if (!password) return null;
  const score = passwordStrength(password);
  const s = STRENGTH[score];
  return (
    <View style={{ gap: 6, marginTop: -6 }}>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i < score ? s.color : colors.surface2 }} />
        ))}
      </View>
      <Text style={[type.small, { color: s.color }]}>{s.label}{score < 3 ? ' · experimenta uma frase longa' : ''}</Text>
    </View>
  );
}

function Welcome({ go }) {
  const [busy, setBusy] = useState(false);
  return (
    <View style={{ flex: 1, padding: space.xl, justifyContent: 'space-between' }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xl }}>
        <Logo size={128} pulse />
        <View style={{ alignItems: 'center', gap: space.sm }}>
          <Label color={colors.neon}>// sistema online</Label>
          <Text style={[type.display, { textAlign: 'center' }]}>Guardião{'\n'}Digital</Text>
          <Text style={[type.bodyMuted, { textAlign: 'center', maxWidth: 300 }]}>
            Treina o teu instinto contra phishing, malware e burlas online. Uma missão de cada vez.
          </Text>
        </View>
      </View>
      <View style={{ gap: space.md }}>
        <Button icon="shield-check" onPress={() => go('signUp')}>Começar missão</Button>
        <Button variant="secondary" onPress={() => go('signIn')}>Já tenho conta</Button>
        {auth.demoAvailable ? (
          <Button variant="ghost" loading={busy} onPress={() => { setBusy(true); auth.signInDemo().finally(() => setBusy(false)); }}>
            Entrar com a conta de demonstração
          </Button>
        ) : null}
      </View>
    </View>
  );
}

function SignIn({ go, setEmail, email }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    const invalid = emailError(email) || (!password ? 'Escreve a palavra-passe.' : null);
    if (invalid) return setError(invalid);
    setBusy(true); setError(null);
    try {
      await auth.signIn({ email, password });
    } catch (e) {
      if (e.code === 'email_not_confirmed') return go('verify');
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell title="Entrar" onBack={() => go('welcome')}>
      <Text style={type.title}>Bem-vindo de volta, agente.</Text>
      <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" placeholder="tu@exemplo.pt" />
      <PasswordField value={password} onChangeText={setPassword} onSubmitEditing={submit} />
      <FormError message={error} />
      <Button onPress={submit} loading={busy}>Entrar</Button>
      <Button variant="ghost" onPress={() => go('forgot')}>Esqueci-me da palavra-passe</Button>
    </Shell>
  );
}

function SignUp({ go, setEmail, email }) {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  async function submit() {
    const next = { name: nameError(name), email: emailError(email), password: passwordError(password) };
    setErrors(next);
    if (next.name || next.email || next.password) return;
    setBusy(true);
    try {
      const { needsConfirmation } = await auth.signUp({ email, password, metadata: { name: name.trim() } });
      if (needsConfirmation) go('verify');
    } catch (e) {
      setErrors({ form: e.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell title="Criar conta" onBack={() => go('welcome')}>
      <Text style={type.title}>Recrutamento</Text>
      <Text style={[type.bodyMuted, { marginTop: -8 }]}>Cria o teu perfil de agente para guardar o progresso.</Text>
      <Field label="Nome de agente" value={name} onChangeText={setName} autoCapitalize="words" placeholder="Como te chamamos?" error={errors.name} />
      <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" placeholder="tu@exemplo.pt" error={errors.email} />
      <PasswordField value={password} onChangeText={setPassword} error={errors.password} autoComplete="new-password" />
      <StrengthMeter password={password} />
      <FormError message={errors.form} />
      <Button onPress={submit} loading={busy}>Criar conta</Button>
    </Shell>
  );
}

function CodeStep({ email, onBack, title, intro, onSubmit, onResend, children }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [resent, setResent] = useState(false);

  async function submit() {
    if (!/^\d{6}$/.test(code.trim())) return setError('O código tem 6 algarismos.');
    setBusy(true); setError(null);
    try { await onSubmit(code); } catch (e) { setError(e.message); } finally { setBusy(false); }
  }

  return (
    <Shell title={title} onBack={onBack}>
      <Text style={type.title}>Verifica o teu email</Text>
      <Text style={type.bodyMuted}>{intro} <Text style={{ color: colors.text, fontFamily: fonts.sans[600] }}>{email}</Text>.</Text>
      {auth.AUTH_MODE === 'local' ? (
        <Text style={[type.small, { color: colors.amber }]}>Modo de desenvolvimento: o código é {auth.DEV_CODE}.</Text>
      ) : null}
      <Field
        label="Código" value={code} onChangeText={setCode} keyboardType="number-pad" maxLength={6} placeholder="000000"
        autoComplete="one-time-code" style={{ flex: 1, color: colors.text, fontFamily: fonts.mono[700], fontSize: 24, letterSpacing: 8 }}
      />
      {children}
      <FormError message={error} />
      <Button onPress={submit} loading={busy}>Confirmar</Button>
      {onResend ? (
        <Button variant="ghost" disabled={resent} onPress={() => onResend().then(() => setResent(true)).catch((e) => setError(e.message))}>
          {resent ? 'Código reenviado' : 'Reenviar código'}
        </Button>
      ) : null}
    </Shell>
  );
}

function Forgot({ go, email, setEmail }) {
  const [sent, setSent] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (!sent) {
    return (
      <Shell title="Recuperar acesso" onBack={() => go('signIn')}>
        <Text style={type.title}>Esqueceste-te?</Text>
        <Text style={type.bodyMuted}>Enviamos-te um código para criares uma palavra-passe nova.</Text>
        <Field label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" placeholder="tu@exemplo.pt" />
        <FormError message={error} />
        <Button loading={busy} onPress={async () => {
          const invalid = emailError(email);
          if (invalid) return setError(invalid);
          setBusy(true); setError(null);
          try { await auth.sendPasswordReset(email); setSent(true); } catch (e) { setError(e.message); } finally { setBusy(false); }
        }}>Enviar código</Button>
      </Shell>
    );
  }

  return (
    <CodeStep
      email={email} title="Nova palavra-passe" onBack={() => setSent(false)} intro="Escreve o código que enviámos para"
      onSubmit={async (code) => {
        const invalid = passwordError(password);
        if (invalid) throw new Error(invalid);
        await auth.verifyResetCode({ email, code });
        await auth.updatePassword(password);
      }}
    >
      <PasswordField label="Nova palavra-passe" value={password} onChangeText={setPassword} autoComplete="new-password" />
      <StrengthMeter password={password} />
    </CodeStep>
  );
}

export default function AuthFlow() {
  const [screen, setScreen] = useState('welcome');
  const [email, setEmail] = useState('');
  const props = { go: setScreen, email, setEmail };

  if (screen === 'signIn') return <SignIn {...props} />;
  if (screen === 'signUp') return <SignUp {...props} />;
  if (screen === 'forgot') return <Forgot {...props} />;
  if (screen === 'verify') {
    return (
      <CodeStep
        email={email} title="Confirmar email" onBack={() => setScreen('signUp')} intro="Enviámos um código de 6 algarismos para"
        onSubmit={(code) => auth.verifyEmailCode({ email, code })}
        onResend={() => auth.resendEmailCode(email)}
      />
    );
  }
  return <Welcome {...props} />;
}
